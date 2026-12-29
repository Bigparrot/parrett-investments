import { useEffect, useState } from 'react';
// public/tickers.json: every US-listed security, one row each, largest companies first.
const KEYS = ['t', 'name', 'sector', 'industry', 'ex', 'size', 'kind'];
export const SIZES = { 4: 'Mega', 3: 'Large', 2: 'Mid', 1: 'Small' };
const RENAMED = { MNMD: 'DFTX', FB: 'META' };
let cache;
export function loadDirectory() {
  cache ??= fetch('tickers.json').then((r) => { if (!r.ok) throw new Error('list'); return r.json(); })
    .then((rows) => { const list = rows.map((r) => Object.fromEntries(KEYS.map((k, i) => [k, typeof r[i] === 'string' ? r[i].trim() : r[i]]))); return { list, map: new Map(list.map((x) => [x.t, x])) }; })
    .catch((e) => { cache = undefined; throw e; });
  return cache;
}
export function useDirectory() {
  const [dir, set] = useState(null), [failed, fail] = useState(false);
  useEffect(() => { let on = true; loadDirectory().then((d) => on && set(d), () => on && fail(true)); return () => { on = false; }; }, []);
  return { dir, failed };
}
export function search(dir, text, limit = 8) {
  const q = text.trim().toLowerCase(); if (!dir || !q) return [];
  const T = RENAMED[q.toUpperCase()]?.toLowerCase() ?? q, exact = [], pre = [], name = [], within = [];
  for (const x of dir.list) {
    const t = x.t.toLowerCase(), n = x.name.toLowerCase();
    if (t === T) exact.push(x); else if (n.startsWith(q)) name.push(x); else if (t.startsWith(q)) pre.push(x); else if (n.includes(q)) within.push(x);
  }
  return [...exact, ...(q.length < 4 ? [...pre, ...name] : [...name, ...pre]), ...within].slice(0, limit);
}
// Turns what someone typed (a ticker or a company name) into a ticker.
export function resolve(dir, text) {
  const up = text.trim().toUpperCase().replace(/^\$/, '').replace('/', '.');
  if (RENAMED[up]) return RENAMED[up];
  if (dir?.map.has(up)) return up;
  if (dir) { const hit = search(dir, text, 1)[0]; if (hit && text.trim().length > 3 && hit.name.toLowerCase().includes(text.trim().toLowerCase())) return hit.t; }
  return /^[A-Z]{1,5}(\.[A-Z]{1,2})?$/.test(up) ? up : null;
}
const to = (page) => (t) => `#${page}-${t.toLowerCase().replaceAll('.', '-')}`;
export const link = to('stock'), briefLink = to('analyst'), valueLink = to('valuation'), noteLink = to('research');
export const fromHash = (sub) => (sub ? sub.toUpperCase().replaceAll('-', '.') : '');
