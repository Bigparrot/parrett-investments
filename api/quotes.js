// GET /api/quotes -> { quotes: { NVDA: { price, prevClose, time } } }
// The Finnhub key stays on the server. It covers the market funds and the model portfolio; other tickers use /api/stock.
// Responses are cached for two minutes so
// many visitors share one set of calls and the free rate limit is respected.
import { finnhubKey } from './_finnhub.js';
import { SYMBOLS } from '../src/data/symbols.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  const key = finnhubKey();
  if (!key) return res.status(503).json({ error: 'FINNHUB_API_KEY is not set.' });

  const rows = await Promise.all(SYMBOLS.map(async (s) => {
    try {
      const r = await fetch(`https://finnhub.io/api/v1/quote?symbol=${s}`, {
        headers: { 'X-Finnhub-Token': key }, signal: AbortSignal.timeout(8000),
      });
      if (!r.ok) return null;
      const q = await r.json();
      return q.c > 0 ? [s, { price: q.c, prevClose: q.pc, time: q.t * 1000 }] : null;
    } catch { return null; }
  }));
  const quotes = Object.fromEntries(rows.filter(Boolean));
  if (!Object.keys(quotes).length) return res.status(502).json({ error: 'No quotes came back.' });
  res.setHeader('Cache-Control', 's-maxage=120, stale-while-revalidate=120');
  res.status(200).json({ quotes });
}
