import { useEffect, useRef, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import AnalysisPanel from './AnalysisPanel';
import './App.css';

function App() {
  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [orientation, setOrientation] = useState('white');
  const [style, setStyle] = useState('positional');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  function syncFen() {
    setFen(gameRef.current.fen());
  }

  function onDrop(sourceSquare, targetSquare) {
    let moveResult = null;
    try {
      moveResult = gameRef.current.move({
        from: sourceSquare,
        to: targetSquare,
        promotion: 'q',
      });
    } catch (err) {
      moveResult = null;
    }

    if (moveResult === null) {
      return false;
    }

    syncFen();
    return true;
  }

  function handleUndo() {
    gameRef.current.undo();
    syncFen();
  }

  function handleReset() {
    gameRef.current.reset();
    syncFen();
  }

  function handleFlip() {
    setOrientation((prev) => (prev === 'white' ? 'black' : 'white'));
  }

  useEffect(() => {
    let cancelled = false;

    async function fetchAnalysis() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch('http://localhost:5000/api/position', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fen }),
        });

        if (!res.ok) {
          throw new Error('Server responded with ' + res.status);
        }

        const result = await res.json();

        if (!cancelled) {
          setAnalysis(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError('Could not reach backend for analysis.');
          setAnalysis(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchAnalysis();

    return () => {
      cancelled = true;
    };
  }, [fen]);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>Chess Opening Explainer</h1>

      <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
        <div style={{ width: 400 }}>
          <Chessboard
            position={fen}
            onPieceDrop={onDrop}
            boardOrientation={orientation}
            boardWidth={400}
          />

          <div style={{ marginTop: '1rem' }}>
            <button onClick={handleUndo}>Undo</button>{' '}
            <button onClick={handleReset}>Reset</button>{' '}
            <button onClick={handleFlip}>Flip</button>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <label>
              Style:{' '}
              <select value={style} onChange={(e) => setStyle(e.target.value)}>
                <option value="positional">Positional</option>
                <option value="tactical">Tactical</option>
              </select>
            </label>
          </div>
        </div>

        <div style={{ width: 400 }}>
          <AnalysisPanel
            analysis={analysis}
            loading={loading}
            error={error}
            style={style}
          />
        </div>
      </div>
    </div>
  );
}

export default App;