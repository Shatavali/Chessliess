function AnalysisPanel({ analysis, loading, error, style }) {
  if (loading) {
    return (
      <div className="analysis-panel">
        <p>Analyzing position...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="analysis-panel">
        <p className="error-text">{error}</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="analysis-panel">
        <p>No data yet.</p>
      </div>
    );
  }

  const evalText = analysis.evaluation?.available
    ? analysis.evaluation.formatted
    : 'Not available for this position';

  if (!analysis.found) {
    return (
      <div className="analysis-panel">
        <p className="eval-line">Stockfish evaluation: {evalText}</p>
        <p>No curated data for this position yet.</p>
      </div>
    );
  }

  const { data, source } = analysis;
  const whiteText = data.whitePlans?.[style] || data.whitePlans?.positional || 'N/A';
  const blackText = data.blackPlans?.[style] || data.blackPlans?.positional || 'N/A';

  return (
    <div className="analysis-panel">
      <div className="source-badge">
        {source === 'curated' ? 'Curated' : 'Cached AI'}
      </div>

      <h2>{data.openingName}</h2>
      <h3>{data.variation}</h3>
      <p className="move-path">{data.movePath}</p>

      <p className="eval-line">Stockfish evaluation: {evalText}</p>

      <section>
        <h4>White's Plan</h4>
        <p>{whiteText}</p>
      </section>

      <section>
        <h4>Black's Plan</h4>
        <p>{blackText}</p>
      </section>

      <section>
        <h4>Key Ideas</h4>
        <ul>
          {data.keyIdeas?.map((idea, i) => (
            <li key={i}>{idea}</li>
          ))}
        </ul>
      </section>

      <section>
        <h4>Practical Tips</h4>
        <ul>
          {data.practicalTips?.map((tip, i) => (
            <li key={i}>{tip}</li>
          ))}
        </ul>
      </section>

      <section>
        <h4>Common Mistakes</h4>
        <ul>
          {data.commonMistakes?.map((mistake, i) => (
            <li key={i}>{mistake}</li>
          ))}
        </ul>
      </section>

      <p className="explorer-placeholder">Opening Explorer stats: coming in a later step</p>
    </div>
  );
}

export default AnalysisPanel;