// GET /api/news              -> recent headlines for part of the model portfolio
// GET /api/news?ticker=AAPL  -> recent headlines for one stock or fund
import { TICKER, finnhub, finnhubKey } from './_finnhub.js';
import { read, save } from './_store.js';
import { STOCKS } from '../src/data/stocks.js';
import { relevant } from '../src/relevant.js';

const HALF_HOUR = 18e5, PER_LOAD = 4;
const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
async function news(ticker, key) {
  const list = await finnhub(`/company-news?symbol=${ticker}&from=${day(10)}&to=${day(0)}`, key);
  if (!Array.isArray(list)) return null;
  const seen = new Set();
  return list.filter((n) => n.headline && /^https:\/\//.test(n.url) && !seen.has(n.headline) && seen.add(n.headline))
    .sort((a, b) => b.datetime - a.datetime)
    .map((n) => ({ ticker, headline: String(n.headline).slice(0, 220), source: String(n.source || ''), url: n.url, time: n.datetime * 1000 }));
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  const key = finnhubKey(), one = req.query.ticker;
  if (!key) return res.status(503).json({ error: 'News is not connected yet.' });
  if (one !== undefined) {
    const ticker = String(one).trim().toUpperCase();
    if (!TICKER.test(ticker)) return res.status(400).json({ error: 'Enter a US ticker, such as AAPL.' });
    const items = await news(ticker, key);
    if (!items) return res.status(502).json({ error: 'News is unavailable right now. Try again in a minute.' });
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600');
    return res.status(200).json({ items: items.slice(0, 60) });
  }
  // A few companies per half hour, to leave room under Finnhub's call limit.
  const turn = Math.floor(Date.now() / HALF_HOUR) % Math.ceil(STOCKS.length / PER_LOAD);
  const kept = await read('headlines');
  if (kept?.turn === turn) { res.setHeader('Cache-Control', 's-maxage=600'); return res.status(200).json({ items: kept.items }); }
  const lists = await Promise.all(STOCKS.slice(turn * PER_LOAD, (turn + 1) * PER_LOAD).map(async (s) => (await news(s.t, key))?.filter((n) => relevant(n.headline, s.t, s.name)).slice(0, 3) || []));
  const items = [0, 1, 2].flatMap((i) => lists.map((l) => l[i]).filter(Boolean));
  if (items.length) await save('headlines', { turn, items });
  else if (kept) items.push(...kept.items);
  res.setHeader('Cache-Control', items.length ? 's-maxage=1800, stale-while-revalidate=86400' : 's-maxage=60');
  res.status(200).json({ items });
}
