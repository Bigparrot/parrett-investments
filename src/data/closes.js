// Daily closing prices, oldest first. closes.json is updated after each trading day by
// .github/workflows/save-closes.yml. The first 30 days came from stockanalysis.com, later ones from Finnhub.
import data from './closes.json';
const label = (iso, year) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...(year && { year: 'numeric' }) });
const SHOWN = 60; // sessions on the comparison chart and sector bars
export const ALL = data.closes;
export const ALL_DATES = data.dates.map((d) => label(d));
export const DATES = ALL_DATES.slice(-SHOWN);
export const CLOSES = Object.fromEntries(Object.entries(ALL).map(([t, a]) => [t, a.slice(-SHOWN)]));
export const SINCE = DATES[0];
export const LAST_DAY = label(data.dates.at(-1), true);
// The model portfolio was bought at this day's close, so it must never move.
const start = data.dates.indexOf('2026-12-28');
export const entryPrice = (t) => ALL[t][start];
