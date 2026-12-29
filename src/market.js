import { useEffect, useRef, useState } from 'react';
import { ALL, LAST_DAY, entryPrice } from './data/closes.js';
export { entryPrice };
import { STOCKS, PORTFOLIO } from './data/stocks.js';
import { SYMBOLS, MARKET } from './data/symbols.js';

export const DEMO = import.meta.env.MODE === 'demo';
export const nyDay = (ms) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
const last = (a) => a[a.length - 1];
const snapshot = () => Object.fromEntries(SYMBOLS.map((t) => [t, { price: last(ALL[t]), prev: ALL[t].at(-2), dir: 0, n: 0 }]));

const WILD = new Set(STOCKS.filter((s) => s.tier === 'Speculative').map((s) => s.t)), CALM = new Set(MARKET);

// mode: "demo" (simulated movement), "live" (Finnhub through /api/quotes) or "close" (last saved closes)
let booting = !DEMO; // until the first answer about live prices
export function useMarket() {
  const [q, setQ] = useState(snapshot);
  const [mode, setMode] = useState(DEMO ? 'demo' : 'loading');
  useEffect(() => {
    if (DEMO) {
      const id = setInterval(() => {
        if (document.hidden) return;
        setQ((old) => {
          const next = { ...old };
          for (const t of SYMBOLS) {
            if (Math.random() > 0.35) continue;
            const o = old[t], base = last(ALL[t]);
            const vol = WILD.has(t) ? 0.0022 : CALM.has(t) ? 0.0003 : 0.0008;
            // A gentle pull back to the real close keeps the demo from drifting.
            const price = +(o.price * (1 + (Math.random() - 0.5) * 2 * vol + (base / o.price - 1) * 0.04)).toFixed(2);
            if (price !== o.price) next[t] = { ...o, price, dir: price > o.price ? 1 : -1, n: o.n + 1 };
          }
          return next;
        });
      }, 1500);
      return () => clearInterval(id);
    }
    // Every 3 minutes, sooner after a miss, and as soon as a tab that was in the background is opened.
    let stop = false, timer, due = 0, first = true;
    const load = async () => {
      clearTimeout(timer);
      if (document.hidden) return;
      let wait = 180000;
      try {
        const got = await Promise.allSettled(['main', 'slow'].map((g) => fetch('/api/quotes?group=' + g).then((r) => (r.ok ? r.json() : Promise.reject()))));
        booting = false;
        const quotes = Object.assign({}, ...got.map((x) => x.value?.quotes));
        if (!Object.keys(quotes).length) throw 0;
        if (got.some((x) => !Object.keys(x.value?.quotes || {}).length)) wait = 60000;
        // The first answer can be a saved one while newer prices are on the way.
        if (first && Date.now() - quotes.SPY?.time > 4e5) wait = 8000;
        first = false;
        if (stop) return;
        setQ((old) => {
          const next = { ...old };
          for (const [t, v] of Object.entries(quotes)) {
            const o = old[t]; if (!o) continue;
            const dir = Math.sign(v.price - o.price);
            next[t] = { live: true, time: v.time, day: nyDay(v.time), price: v.price, prev: v.prevClose, dir, n: o.n + (dir ? 1 : 0) };
          }
          return next;
        });
        setMode('live');
      } catch { wait = 30000; if (!stop) setMode((m) => (m === 'live' || m === 'stale' ? 'stale' : 'close')); }
      if (!stop) { due = Date.now() + wait; timer = setTimeout(load, wait); }
    };
    const shown = () => { if (!document.hidden && Date.now() >= due) load(); };
    load();
    document.addEventListener('visibilitychange', shown);
    return () => { stop = true; clearTimeout(timer); document.removeEventListener('visibilitychange', shown); };
  }, []);
  return { q, mode };
}

export const MODE_TEXT = {
  loading: 'Loading live prices',
  demo: 'Demo: prices move for show, starting from the ' + LAST_DAY + ' close',
  live: 'Live prices from Finnhub, refreshed every few minutes',
  stale: 'Live prices paused. Showing the last prices received',
  close: 'Showing ' + LAST_DAY + ' closing prices',
};

export const SHARES = Object.fromEntries(STOCKS.map((s) => [s.t, (PORTFOLIO.start * s.weight) / 100 / entryPrice(s.t)]));
export const previousValue = (q) => STOCKS.reduce((n, s) => n + SHARES[s.t] * q[s.t].prev, 0);
export const totalValue = (q) => STOCKS.reduce((n, s) => n + SHARES[s.t] * q[s.t].price, 0);

export const usd = (n, d = 2) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: d, maximumFractionDigits: d });
export const pct = (n, d = 2) => { const s = Math.abs(n).toFixed(d); return (+s === 0 ? '' : n > 0 ? '+' : '−') + s + '%'; };
export const tone = (n) => (Math.abs(n) < 0.005 ? '' : n > 0 ? 'up' : 'down');

const HOLIDAYS = new Set(['2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24']);
const EARLY = new Set(['2027-11-26']);
export function useClock() {
  const [now, set] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => set(new Date()), 1000); return () => clearInterval(id); }, []);
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((x) => [x.type, x.value]));
  const day = `${p.year}-${p.month}-${p.day}`, m = +p.hour * 60 + +p.minute;
  const open = !['Sat', 'Sun'].includes(p.weekday) && !HOLIDAYS.has(day) && m >= 570 && m < (EARLY.has(day) ? 780 : 960);
  const time = now.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', second: '2-digit' });
  return { open, time };
}

export function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

// What to call the latest move: today, or the last session when the market hasn't opened yet.
const clockTime = (ms) => new Date(ms).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' });
export function session(q) {
  const s = q.SPY;
  if (DEMO) return { word: 'Today', stamp: 'Demo prices' };
  if (!s.live && booting) return { word: 'Today', stamp: 'Loading live prices' };
  if (!s.live) return { word: 'Latest close', stamp: LAST_DAY };
  const name = new Date(s.time).toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' });
  if (s.day !== nyDay(Date.now())) return { word: name, stamp: `${name}'s close` };
  return { word: 'Today', stamp: Date.now() - s.time < 12e5 ? `Live, updated ${clockTime(s.time)} ET` : `Today's close` };
}
