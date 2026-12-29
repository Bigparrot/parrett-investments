// Adds the latest closing prices to src/data/closes.json. Run by .github/workflows/save-closes.yml.
// It reads the public site, so no API key is needed here.
import { readFileSync, writeFileSync } from 'node:fs';
import { SYMBOLS } from '../src/data/symbols.js';

const SITE = process.env.SITE || 'https://parrett-investments.vercel.app';
const FILE = new URL('../src/data/closes.json', import.meta.url);
const SPLITS = [1.5, 2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30, 40, 50];
const ny = (ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(ms).map((x) => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute }; };

// Returns the updated data, or a string saying why nothing was added.
export function addDay(data, quotes, now) {
  const missing = SYMBOLS.filter((t) => !(quotes[t]?.price > 0));
  if (missing.length) return 'Missing prices: ' + missing.join(', ');
  const day = ny(quotes.SPY.time).day, today = ny(now);
  if (day <= data.dates.at(-1)) return `Already have ${day}`;
  if (day === today.day && today.min < 16 * 60 + 5) return 'The market has not closed yet';
  const old = SYMBOLS.filter((t) => ny(quotes[t].time).day !== day);
  if (old.length) return `Not from ${day}: ` + old.join(', ');
  const closes = {};
  for (const t of SYMBOLS) {
    let past = data.closes[t];
    // After a stock split the earlier prices no longer line up, so rescale them.
    const ratio = past.at(-1) / quotes[t].prevClose;
    const split = SPLITS.flatMap((n) => [n, 1 / n]).find((n) => Math.abs(ratio / n - 1) < 0.01);
    if (split) { console.log(`${t}: rescaled for a split, ${split}`); past = past.map((p) => +(p / split).toFixed(4)); }
    closes[t] = [...past, +quotes[t].price.toFixed(2)];
  }
  return { dates: [...data.dates, day], closes };
}

const text = (d) => `{\n"dates": ${JSON.stringify(d.dates)},\n"closes": {\n${Object.entries(d.closes).map(([t, a]) => `${JSON.stringify(t)}: ${JSON.stringify(a)}`).join(',\n')}\n}\n}\n`;

if (process.argv[1]?.endsWith('save-closes.mjs')) {
  const data = JSON.parse(readFileSync(FILE, 'utf8'));
  for (let tries = 1; ; tries++) {
    let out;
    try {
      const got = await Promise.all(['main', 'slow'].map((g) => fetch(`${SITE}/api/quotes?group=${g}&at=${Date.now()}`).then((r) => r.json())));
      out = addDay(data, Object.assign({}, ...got.map((x) => x.quotes)), Date.now());
    } catch (e) { out = 'Could not read prices: ' + e.message; }
    if (typeof out === 'object') { writeFileSync(FILE, text(out)); console.log('Saved', out.dates.at(-1)); break; }
    console.log(out);
    if (/^(Already|The market)/.test(out)) break; // a holiday or an early run is fine
    if (tries === 6) process.exit(1);
    await new Promise((r) => setTimeout(r, 90000));
  }
}
