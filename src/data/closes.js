// Daily closing prices, oldest first. closes.json is updated after each trading day by
// .github/workflows/save-closes.yml. The first 30 days came from stockanalysis.com, later ones from Finnhub.
import data from './closes.json';
const label = (iso, year) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...(year && { year: 'numeric' }) });
export const ALL = data.closes;
const LABELS = data.dates.map((d) => label(d)), LAST_ISO = data.dates.at(-1);
export const LAST_DAY = label(LAST_ISO, true);

// Chart ranges, in trading days. Longer ones appear once enough days are saved.
export const RANGES = [['Week', 5, 'past week'], ['Month', 21, 'past month'], ['3 months', 63, 'past three months'], ['Year', 252, 'past year']].filter(([, n]) => n < data.dates.length);
export const MONTH = 21;

// The last n trading days of a stock, ending with the live price when the market has moved on from the last saved close.
export function series(t, v, n) {
  const y = ALL[t].slice(), days = LABELS.slice();
  if (v?.day > LAST_ISO) { y.push(v.price); days.push('Now'); }
  return { y: y.slice(-n - 1), days: days.slice(-n - 1) };
}
export const change = (t, v, n) => { const { y } = series(t, v, n); return (y.at(-1) / y[0] - 1) * 100; };

// The model portfolio was bought at this day's close, so it must never move.
const START = data.dates.indexOf('2026-12-28');
export const entryPrice = (t) => ALL[t][START];
export const sinceStart = (t, v) => { const { y, days } = series(t, v, 1e5); return { y: y.slice(START), days: days.slice(START) }; };
