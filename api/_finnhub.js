import { read, save } from './_store.js';
// Shared helper. The leading underscore keeps Vercel from serving this file.
// The key was saved in Vercel as FINHUB_API_KEY (one N), so both spellings work.
export const finnhubKey = () => (process.env.FINNHUB_API_KEY || process.env.FINHUB_API_KEY || '').trim().replace(/^["']|["']$/g, '');
export const groqKey = () => (process.env.GROQ_API_KEY || '').trim().replace(/^["']|["']$/g, '');
export const TICKER = /^[A-Z]{1,5}(\.[A-Z]{1,2})?$/;
export async function finnhub(path, key) {
  try {
    const r = await fetch(`https://finnhub.io/api/v1${path}`, { headers: { 'X-Finnhub-Token': key }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) { console.error('finnhub', path.split('?')[0], r.status); return null; }
    return await r.json();
  } catch (e) { console.error('finnhub', path.split('?')[0], e.name); return null; }
}
// Works for stocks and funds. Returns null when data is down and { found: false } for an unknown ticker.
// Kept in memory for a minute, so a lookup followed by a brief doesn't ask Finnhub twice.
const recent = new Map();
export async function company(ticker, key) {
  const hit = recent.get(ticker);
  if (hit && Date.now() - hit.at < 60000) return hit.data;
  const data = await load(ticker, key);
  if (data?.found) { if (recent.size > 200) recent.clear(); recent.set(ticker, { at: Date.now(), data }); }
  return data;
}
async function load(ticker, key) {
  // The profile and ratios barely change in a day, so only the price is asked for again.
  const kept = await read('company-' + ticker), reuse = !!kept;
  const [quote, profile, metric] = await Promise.all([finnhub(`/quote?symbol=${ticker}`, key), ...(reuse ? [kept.profile, kept.metric]
    : [finnhub(`/stock/profile2?symbol=${ticker}`, key), finnhub(`/stock/metric?symbol=${ticker}&metric=all`, key)])]);
  if (!reuse && profile && metric) {
    // The full metric answer is large, so keep only what the site uses.
    const { name, finnhubIndustry, currency, marketCapitalization } = profile, m = metric.metric || {};
    const keep = ['52WeekLow', '52WeekHigh', 'peTTM', 'psTTM', 'dividendYieldIndicatedAnnual', 'beta', 'revenueGrowthTTMYoy', 'netProfitMarginTTM'];
    await save('company-' + ticker, { profile: { name, finnhubIndustry, currency, marketCapitalization }, metric: { metric: Object.fromEntries(keep.map((k) => [k, m[k]])) } }, 6 * 3600);
  }
  if (!quote) return null;
  if (!(quote.c > 0)) return { found: false };
  let name = profile?.name;
  if (!name) name = (await finnhub(`/search?q=${ticker}`, key))?.result?.find((x) => x.symbol === ticker)?.description || ticker;
  const m = metric?.metric || {}, n = (x) => (Number.isFinite(x) ? x : null);
  // Some tickers get another share class's yearly range (BRK.B gets BRK.A's). Hide a range the price can't belong to.
  let low = n(m['52WeekLow']), high = n(m['52WeekHigh']);
  if (low > quote.c * 1.2 || high < quote.c * 0.8) low = high = null;
  return { found: true, ticker, name, industry: profile?.finnhubIndustry || null, price: quote.c, changePercent: n(quote.dp), prevClose: n(quote.pc), dayLow: n(quote.l), dayHigh: n(quote.h), time: quote.t * 1000,
    // Some foreign companies are reported in their home currency, so only show a value known to be in dollars.
    marketCapMillions: (profile?.currency || 'USD') === 'USD' && profile?.marketCapitalization < 2e7 ? n(profile.marketCapitalization) : null, low52: low, high52: high, pe: n(m.peTTM), salesMultiple: n(m.psTTM), dividendYield: n(m.dividendYieldIndicatedAnnual), beta: n(m.beta), revenueGrowthPercent: n(m.revenueGrowthTTMYoy), netMarginPercent: n(m.netProfitMarginTTM) };
}
