const LICHESS_CLOUD_EVAL_URL = 'https://lichess.org/api/cloud-eval';

// Fetches a Stockfish cloud evaluation from Lichess
export async function getCloudEval(fen) {
  try {
    console.log('\n========== LICHESS CLOUD EVAL ==========');
    console.log('FEN:', fen);

    const url = `${LICHESS_CLOUD_EVAL_URL}?fen=${encodeURIComponent(fen)}&multiPv=1`;

    console.log('Request URL:', url);

    const res = await fetch(url);

    console.log('Response Status:', res.status);

    if (res.status === 404) {
      console.log('No evaluation found on Lichess.');
      return null;
    }

    if (!res.ok) {
      console.log('Request failed.');
      return null;
    }

    const data = await res.json();

    console.log('Raw Response:');
    console.log(JSON.stringify(data, null, 2));

    const bestLine = data.pvs?.[0];

    if (!bestLine) {
      console.log('No principal variation returned.');
      return null;
    }

    console.log('Evaluation Found!');
    console.log('Depth:', data.depth);
    console.log('CP:', bestLine.cp);
    console.log('Mate:', bestLine.mate);
    console.log('Best Line:', bestLine.moves);

    return {
      depth: data.depth ?? null,
      cp: typeof bestLine.cp === 'number' ? bestLine.cp : null,
      mate: typeof bestLine.mate === 'number' ? bestLine.mate : null,
      bestLine: bestLine.moves ?? null,
    };
  } catch (err) {
    console.error('Lichess Cloud Eval Error:');
    console.error(err);
    return null;
  }
}

// Converts the raw evaluation into a readable string
export function formatEval(evalData) {
  if (!evalData) return null;

  if (evalData.mate !== null) {
    return evalData.mate > 0
      ? `White mates in ${evalData.mate}`
      : `Black mates in ${Math.abs(evalData.mate)}`;
  }

  if (evalData.cp !== null) {
    const pawns = (evalData.cp / 100).toFixed(2);
    const sign = evalData.cp > 0 ? '+' : '';
    return `${sign}${pawns}`;
  }

  return null;
}