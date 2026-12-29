// GET /api/earnings -> expected report dates over the next five weeks for the companies in the notes and other large names.
import { finnhub, finnhubKey } from './_finnhub.js';
import { read, save } from './_store.js';
import { NOTES } from '../src/data/stocks.js';

const LARGE = ['AAPL', 'GOOGL', 'TSLA', 'AVGO', 'WMT', 'NFLX', 'BAC', 'WFC', 'GS', 'C', 'MS', 'UNH', 'JNJ', 'V', 'MA', 'XOM', 'HD', 'COST', 'KO', 'PEP', 'MU', 'ORCL', 'DAL', 'INTC', 'BA', 'GE', 'DIS'];
const NAMES = Object.fromEntries(NOTES.map((s) => [s.t, s.name]));
const FOLLOWED = new Set([...Object.keys(NAMES), ...LARGE]);
const day = (n) => new Date(Date.now() + n * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
async function earnings(key) {
  // Asked for in parts because one busy stretch can fill Finnhub's row limit.
  const parts = await Promise.all([[0, 11], [12, 23], [24, 35]].map(([a, b]) => finnhub(`/calendar/earnings?from=${day(a)}&to=${day(b)}`, key)));
  const list = parts.flatMap((p) => p?.earningsCalendar || []).filter((e) => FOLLOWED.has(e.symbol) && /^\d{4}-\d\d-\d\d$/.test(e.date))
    .map((e) => ({ ticker: e.symbol, name: NAMES[e.symbol] || null, date: e.date, when: { bmo: 'before the open', amc: 'after the close' }[e.hour] || null, eps: Number.isFinite(e.epsEstimate) ? e.epsEstimate : null }))
    .sort((a, b) => a.date.localeCompare(b.date) || !NAMES[a.ticker] - !NAMES[b.ticker]);
  return { list: list.slice(0, 40), full: parts.every(Boolean) };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  if (!finnhubKey()) return res.status(503).json({ error: 'Earnings dates are not connected yet.' });
  const kept = await read('earnings');
  const { list, full } = kept || (await earnings(finnhubKey()));
  if (!kept && full) await save('earnings', { list, full }, 21600);
  res.setHeader('Cache-Control', full ? 's-maxage=21600, stale-while-revalidate=86400' : 's-maxage=60');
  if (!full && !list.length) return res.status(502).json({ error: 'Earnings dates are unavailable right now.' });
  res.status(200).json({ earnings: list });
}
