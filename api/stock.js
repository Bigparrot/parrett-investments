// GET /api/stock?ticker=AAPL -> price and key figures for any US-listed stock or fund.
import { TICKER, company } from './_finnhub.js';
export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  const ticker = String(req.query.ticker || '').trim().toUpperCase();
  if (!TICKER.test(ticker)) return res.status(400).json({ error: 'Enter a US ticker, such as AAPL.' });
  if (!process.env.FINNHUB_API_KEY) return res.status(503).json({ error: 'Live prices are not connected yet.' });
  const c = await company(ticker, process.env.FINNHUB_API_KEY);
  if (!c) return res.status(502).json({ error: 'Market data is unavailable right now. Try again shortly.' });
  if (!c.found) return res.status(404).json({ error: `No price found for ${ticker}.` });
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
  res.status(200).json(c);
}
