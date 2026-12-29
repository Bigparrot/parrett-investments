// GET /api/quotes?group=main|slow -> { quotes: { NVDA: { price, prevClose, time } } }
// "main" is the index funds and most of the model portfolio, "slow" is the sector, bond and gold funds and the watchlist. Other tickers use /api/stock.
// Finnhub's free plan allows about 60 calls a minute, so symbols go out in small batches and the
// answer is cached for every visitor: 3 minutes for main, 10 minutes for slow.
import { finnhub, finnhubKey } from './_finnhub.js';
import { read, save } from './_store.js';
import { INDEXES, MARKET_SECTORS, FUND_TICKERS, PICKS, WATCH } from '../src/data/symbols.js';

const GROUPS = { main: [[...INDEXES.map((x) => x[0]), ...FUND_TICKERS.slice(0, 3), ...PICKS], 180], slow: [[...MARKET_SECTORS.map((x) => x[0]), ...FUND_TICKERS.slice(3), ...WATCH], 600] };
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  const group = GROUPS[req.query.group] ? req.query.group : 'main', [symbols, seconds] = GROUPS[group];
  const key = finnhubKey();
  if (!key) return res.status(503).json({ error: 'FINNHUB_API_KEY is not set.' });

  const lastGood = (await read('quotes-' + group)) || {};
  const quotes = {}, now = Date.now(), old = (s, ms) => !(lastGood[s]?.at > now - ms);
  // Only ask for prices that aren't already recent here, whichever region or job is calling.
  const due = symbols.filter((s) => old(s, seconds * 900));
  for (let i = 0; i < due.length; i += 8) {
    if (i) await pause(500);
    const batch = await Promise.all(due.slice(i, i + 8).map(async (s) => [s, await finnhub(`/quote?symbol=${s}`, key)]));
    for (const [s, q] of batch) if (q?.c > 0) lastGood[s] = { at: now, quote: { price: q.c, prevClose: q.pc, time: q.t * 1000 } };
    // If a whole batch fails, the limit is probably used up, so stop rather than spend more of it.
    if (batch.every(([, q]) => !q)) break;
  }
  if (due.some((s) => lastGood[s]?.at === now)) await save('quotes-' + group, lastGood);
  const full = !symbols.some((s) => old(s, seconds * 1000));
  for (const s of symbols) if (!old(s, 864e5)) quotes[s] = lastGood[s].quote;
  // An empty or partial answer is kept briefly, so visitors don't keep hitting the limit.
  res.setHeader('Cache-Control', full ? `s-maxage=${seconds}, stale-while-revalidate=3600` : 's-maxage=45');
  if (!Object.keys(quotes).length) return res.status(200).json({ quotes: {}, error: 'No quotes came back.' });
  res.status(200).json({ quotes });
}
