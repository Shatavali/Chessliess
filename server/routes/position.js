import { Router } from 'express';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { getCloudEval, formatEval } from '../services/lichessEval.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const curatedPath = join(__dirname, '..', 'data', 'curated-italian.json');
const cachePath = join(__dirname, '..', 'data', 'generated-cache.json');

const curatedData = JSON.parse(readFileSync(curatedPath, 'utf-8'));

let cacheData = {};
if (existsSync(cachePath)) {
  cacheData = JSON.parse(readFileSync(cachePath, 'utf-8'));
} else {
  writeFileSync(cachePath, JSON.stringify({}, null, 2));
}

function saveCache() {
  writeFileSync(cachePath, JSON.stringify(cacheData, null, 2));
}

const router = Router();

function isValidFenFormat(fen) {
  if (typeof fen !== 'string') return false;
  const parts = fen.trim().split(' ');
  return parts.length === 6;
}

function normalizeFen(fen) {
  return fen.trim().split(' ').slice(0, 4).join(' ');
}

router.post('/', async (req, res) => {
  const { fen } = req.body;

  if (!isValidFenFormat(fen)) {
    return res.status(400).json({ error: 'Invalid or missing FEN string' });
  }

  const key = normalizeFen(fen);
  const curatedMatch = curatedData[key];

  let rawEval = null;

  if (cacheData[key]) {
    rawEval = cacheData[key];
  } else {
    rawEval = await getCloudEval(key);
    if (rawEval) {
      cacheData[key] = rawEval;
      saveCache();
    }
  }

  const evaluation = rawEval
    ? { available: true, ...rawEval, formatted: formatEval(rawEval) }
    : { available: false };

  if (curatedMatch) {
    return res.json({
      fen,
      found: true,
      source: 'curated',
      data: curatedMatch,
      evaluation,
    });
  }

  res.json({
    fen,
    found: false,
    source: null,
    data: null,
    evaluation,
  });
});

export default router;
