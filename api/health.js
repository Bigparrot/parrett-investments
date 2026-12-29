// GET /api/health -> whether each service accepts its key. Never returns a key or any part of one.
import { finnhubKey, groqKey } from './_finnhub.js';
// How many calls the plan allows, and the seconds until it resets, when the service says.
const note = (r) => { const h = (n) => r.headers.get('x-ratelimit-' + n), t = +h('reset'); return h('limit') == null ? '' : `, ${h('remaining')} of ${h('limit')} calls left${t ? `, resets in ${Math.round(t - Date.now() / 1000)}s` : ''}`; };
const check = async (key, url, headers) => {
  if (!key) return 'no key saved';
  try {
    const r = await fetch(url, { headers, signal: AbortSignal.timeout(8000) });
    return r.ok ? `working${note(r)}` : r.status === 401 || r.status === 403 ? `key refused (${r.status})` : r.status === 429 ? `limit reached (429)${note(r)}` : `error (${r.status})`;
  } catch (e) { return e.name === 'TimeoutError' ? 'timed out' : 'could not connect, or the key has characters that are not allowed'; }
};
export default async function handler(req, res) {
  const f = finnhubKey(), g = groqKey();
  const [finnhub, groq] = await Promise.all([
    check(f, 'https://finnhub.io/api/v1/quote?symbol=AAPL', { 'X-Finnhub-Token': f }),
    check(g, 'https://api.groq.com/openai/v1/models', { Authorization: `Bearer ${g}` }),
  ]);
  res.setHeader('Cache-Control', 's-maxage=30');
  res.status(200).json({ finnhub, groq });
}
