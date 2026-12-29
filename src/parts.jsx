import { useState } from 'react';
import { RANGES, MONTH, series } from './data/closes.js';
import { STOCKS, SECTORS, GROUPS } from './data/stocks.js';
import { MARKET_SECTORS } from './data/symbols.js';
import { search, useDirectory, link, resolve } from './directory.js';
import { usd, pct, tone, useWidth } from './market.js';

export function Price({ v, d }) {
  return <span key={v.n} className={'num ' + (v.n ? (v.dir > 0 ? 'fu' : 'fd') : '')}>{usd(v.price, d)}</span>;
}
export const Change = ({ v }) => { const c = (v.price / v.prev - 1) * 100; return <span className={'num ' + tone(c)}>{pct(c)}</span>; };

export function Spark({ t, v, w = 104, h = 32 }) {
  const a = series(t, v, MONTH).y, price = a.at(-1), lo = Math.min(...a), hi = Math.max(...a);
  const pts = a.map((y, i) => `${((i / (a.length - 1)) * (w - 4) + 2).toFixed(1)},${(h - 3 - ((y - lo) / (hi - lo || 1)) * (h - 6)).toFixed(1)}`);
  const up = price >= a[0];
  return (
    <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${t} over the past month: ${up ? 'up' : 'down'}`}>
      <polyline points={pts.join(' ')} fill="none" stroke={up ? 'var(--up)' : 'var(--down)'} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

const SETS = {
  market: { label: 'Market sectors', first: 'SPY', items: [['SPY', 'S&P 500'], ...MARKET_SECTORS].map(([t, name]) => ({ t, name, color: t === 'SPY' ? '#e9eff1' : '#7fb4e6' })) },
  picks: { label: 'Model portfolio', first: 'META', items: STOCKS.map((s) => ({ t: s.t, name: s.name, color: SECTORS[s.sector].color })) },
};

export function Ranges({ n, set }) {
  return <div className="seg" role="group" aria-label="Time range">{RANGES.map(([l, k]) => <button key={k} aria-pressed={n === k} onClick={() => set(k)}>{l}</button>)}</div>;
}
export const rangeName = (n) => RANGES.find((r) => r[1] === n)[2];

// Prices indexed to the start of the range, for the market's sectors or the model portfolio.
export function CoverageChart({ q }) {
  const [set, setSet] = useState('market'), [n, setN] = useState(MONTH);
  const [sel, setSel] = useState('SPY');
  const items = SETS[set].items;
  const [hover, setHover] = useState(null);
  const [ref, w] = useWidth();
  const h = w < 560 ? 280 : 380, L = 46, R = 62, T = 16, B = 30;
  const all = items.map((s) => { const p = series(s.t, q[s.t], n); return { s, p: p.y, days: p.days, y: p.y.map((c) => (c / p.y[0] - 1) * 100) }; });
  const flat = all.flatMap((a) => a.y), span = Math.max(...flat) - Math.min(...flat), step = span > 30 ? 10 : span > 12 ? 5 : 2;
  const lo = Math.floor(Math.min(...flat) / step) * step, hi = Math.ceil(Math.max(...flat) / step) * step || step;
  const cur = all.find((a) => a.s.t === sel), color = cur.s.color, end = cur.y.length - 1;
  const X = (i) => L + (i / end) * (w - L - R), Y = (v) => T + ((hi - v) / (hi - lo)) * (h - T - B);
  const path = (y) => y.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  const i = Math.min(hover ?? end, end);
  const ticks = []; for (let v = lo; v <= hi; v += step) ticks.push(v);
  const xt = [0, 1, 2, 3].map((k) => Math.round((k / 3) * end));
  return (
    <figure className="cov">
      <figcaption>
        <div><h2 className="big">The {rangeName(n)}, compared</h2><p>{set === 'market' ? 'Each sector is shown by the fund that tracks it.' : 'Every stock in the model portfolio.'}</p></div>
        <div className="acts"><Ranges n={n} set={setN} />
        <div className="seg" role="group" aria-label="What to chart">{Object.entries(SETS).map(([k, v]) => <button key={k} aria-pressed={set === k} onClick={() => { setSet(k); setSel(v.first); }}>{v.label}</button>)}</div></div>
        <p className="read"><b style={{ color }}>{cur.s.name}</b> <span>{cur.days[i]}</span> <b className="num">{usd(cur.p[i])}</b> <b className={'num ' + tone(cur.y[i])}>{pct(cur.y[i], 1)}</b></p>
      </figcaption>
      <div ref={ref} className="plot" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(end, Math.round(((e.clientX - r.left - L) / (w - L - R)) * end)))); }} onPointerLeave={() => setHover(null)}>
        {w > 0 && <svg width={w} height={h} role="img" aria-label={`Line chart of ${items.length} lines over the ${rangeName(n)}. ${cur.s.name} is ${pct(cur.y.at(-1), 1)}.`}>
          {ticks.map((v) => <g key={v}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeWidth={v ? 1 : 2} /><text x={L - 8} y={Y(v) + 4} textAnchor="end">{v > 0 ? '+' : v < 0 ? '−' : ''}{Math.abs(v)}%</text></g>)}
          {xt.map((k) => <text key={k} x={X(k)} y={h - 8} textAnchor={k === 0 ? 'start' : 'middle'}>{cur.days[k]}</text>)}
          {all.filter((a) => a.s.t !== sel).map((a) => <path key={a.s.t} d={path(a.y)} fill="none" stroke="#3a4d59" strokeWidth="1.2" />)}
          <path d={path(cur.y)} fill="none" stroke={color} strokeWidth="3" strokeLinejoin="round" />
          {hover != null && <line x1={X(i)} x2={X(i)} y1={T} y2={h - B} stroke="var(--mute)" strokeDasharray="3 4" />}
          <circle cx={X(i)} cy={Y(cur.y[i])} r="5" fill={color} stroke="var(--bg)" strokeWidth="2" />
          <text x={w - R + 10} y={Y(cur.y.at(-1)) + 5} className="tag" fill={color}>{sel}</text>
        </svg>}
      </div>
      <div className="chips" role="group" aria-label="Choose a stock">
        {items.map((s) => <button key={s.t} aria-pressed={s.t === sel} onClick={() => setSel(s.t)}><i style={{ background: s.color }} />{set === 'market' ? s.name : s.t}</button>)}
      </div>
    </figure>
  );
}

export function Select({ id, label, value, onChange, options }) {
  return <label className="sel" htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
}

export function Allocation() {
  const sums = Object.entries(GROUPS).map(([k, s]) => ({ k, ...s, w: STOCKS.filter((x) => SECTORS[x.sector].group === k).reduce((n, x) => n + x.weight, 0) }));
  return (
    <div className="alloc">
      {sums.map((s) => (
        <div key={s.k} style={{ flexGrow: s.w, flexBasis: 0 }}>
          <div className="blocks">{STOCKS.filter((x) => SECTORS[x.sector].group === s.k).sort((a, b) => b.weight - a.weight).map((x) => <a key={x.t} href={link(x.t)} title={`${x.name}, ${x.weight}%`} aria-label={`${x.name}, ${x.weight}%`} style={{ flexGrow: x.weight, background: s.color }}><span>{x.t}</span></a>)}</div>
          <p><b>{s.w}%</b> {s.name}</p>
        </div>
      ))}
    </div>
  );
}

// Finds any US-listed stock or fund by ticker or name.
export function Lookup({ id, value, onChange, onPick, button = 'Look up', busy, label = 'Ticker or company name' }) {
  const { dir, failed } = useDirectory();
  const [show, setShow] = useState(false), [err, setErr] = useState('');
  const hits = show ? search(dir, value, 7) : [];
  const pick = (t) => { setShow(false); setErr(''); onPick(t); };
  return (
    <form className="ask" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setShow(false); }} onKeyDown={(e) => { if (e.key === 'Escape') setShow(false); }}
      onSubmit={(e) => { e.preventDefault(); if (busy) return; const t = resolve(dir, value); if (t) pick(t); else setErr('No match. Try a ticker such as AAPL, or a company name.'); }}>
      <label className="sel" htmlFor={id}><span>{label}</span><input id={id} value={value} autoComplete="off" spellCheck="false" placeholder="AAPL, Walmart, VOO" onFocus={() => setShow(true)} onChange={(e) => { onChange(e.target.value); setShow(true); setErr(''); }} /></label>
      <button className="btn" disabled={busy}>{button}</button>
      {hits.length > 0 && <ul className="hits">{hits.map((x) => <li key={x.t}><button type="button" onClick={() => pick(x.t)}><b>{x.t}</b><span>{x.name}</span><small>{x.kind === 'Stock' ? x.ex : x.kind}</small></button></li>)}</ul>}
      {(err || failed) && <p className="small" role="alert">{err || 'The company list did not load, so type an exact ticker.'}</p>}
    </form>
  );
}
