// GET /api/quotes?group=main|watch -> { quotes: { NVDA: { price, prevClose, time } } }
// "main" is the market funds and model portfolio, "watch" is the watchlist. Other tickers use /api/stock.
// Finnhub's free plan allows about 60 calls a minute, so symbols go out in small batches and the
// answer is cached for every visitor: 3 minutes for main, 10 minutes for the watchlist.
import { finnhub, finnhubKey } from './_finnhub.js';
import { MARKET, PICKS, WATCH } from '../src/data/symbols.js';

const GROUPS = { main: [[...MARKET, ...PICKS], 180], watch: [WATCH, 600] };
const lastGood = {}; // kept while this server stays warm, for when a refresh is refused
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  const [symbols, seconds] = GROUPS[req.query.group] || GROUPS.main;
  const key = finnhubKey();
  if (!key) return res.status(503).json({ error: 'FINNHUB_API_KEY is not set.' });

  const quotes = {};
  for (let i = 0; i < symbols.length; i += 8) {
    if (i) await pause(500);
    const batch = await Promise.all(symbols.slice(i, i + 8).map(async (s) => [s, await finnhub(`/quote?symbol=${s}`, key)]));
    for (const [s, q] of batch) if (q?.c > 0) quotes[s] = { price: q.c, prevClose: q.pc, time: q.t * 1000 };
    // If a whole batch fails, the limit is probably used up, so stop rather than spend more of it.
    if (batch.every(([, q]) => !q)) break;
  }
  const got = Object.keys(quotes).length;
  // An empty or partial answer is kept briefly, so visitors don't keep hitting the limit.
  res.setHeader('Cache-Control', got === symbols.length ? `s-maxage=${seconds}, stale-while-revalidate=${seconds}` : 's-maxage=45');
  Object.assign(lastGood, quotes);
  for (const s of symbols) if (!quotes[s] && lastGood[s]?.time > Date.now() - 36e5) quotes[s] = lastGood[s];
  if (!Object.keys(quotes).length) return res.status(200).json({ quotes: {}, error: 'No quotes came back.' });
  res.status(200).json({ quotes });
}
