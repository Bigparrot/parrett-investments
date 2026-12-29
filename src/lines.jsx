import { useState } from 'react';
import { pct, tone, useWidth } from './market.js';

// Two or three lines that all start at 0%. lines: [{ name, color, y }], where y is in percent.
export function Lines({ lines, days, title, label, children }) {
  const [ref, w] = useWidth(), [hover, setHover] = useState(null), n = days.length - 1, i = Math.min(hover ?? n, n);
  const flat = lines.flatMap((l) => l.y), lo = Math.min(...flat, 0), hi = Math.max(...flat, 0), pad = (hi - lo || 1) * 0.1, a = lo - pad, b = hi + pad;
  const h = w < 560 ? 260 : 320, L = 52, R = 18, T = 12, B = 30, X = (k) => L + (k / n) * (w - L - R), Y = (v) => T + ((b - v) / (b - a)) * (h - T - B);
  const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find((s) => (b - a) / s <= 6) || 200, ticks = []; for (let k = Math.ceil(a / step); k * step <= b; k++) ticks.push(k * step);
  const xt = [...new Set([0, 1, 2, 3].map((k) => Math.round((k / 3) * n)))];
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left - L) / (w - L - R)) * n)))); };
  const key = (e) => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); setHover(Math.max(0, Math.min(n, i + s))); } };
  return (
    <figure className="cov"><figcaption><h2>{title}</h2>{children}
      <p className="read keys"><span>{days[i]}</span>{lines.map((l) => <span key={l.name}><i style={{ background: l.color }} />{l.name} <b className={'num ' + tone(l.y[i])}>{pct(l.y[i], 1)}</b></span>)}</p></figcaption>
      <div ref={ref} className="plot" tabIndex={0} role="group" aria-label={`${label} Use the left and right arrow keys to read each day.`} onPointerMove={move} onPointerLeave={() => setHover(null)} onKeyDown={key} onBlur={() => setHover(null)}>
        {w > 0 && <svg width={w} height={h} aria-hidden="true">
          {ticks.map((v) => <g key={v}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeWidth={Math.abs(v) < 1e-9 ? 2 : 1} /><text x={L - 8} y={Y(v) + 4} textAnchor="end">{pct(v, step < 1 ? 1 : 0)}</text></g>)}
          {xt.map((k, j) => <text key={k} x={X(k)} y={h - 8} textAnchor={j === 0 ? 'start' : k === n ? 'end' : 'middle'}>{days[k]}</text>)}
          {hover != null && <line x1={X(i)} x2={X(i)} y1={T} y2={h - B} stroke="var(--mute)" />}
          {lines.map((l) => <g key={l.name}><path d={l.y.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join('')} fill="none" stroke={l.color} strokeWidth="2.5" strokeLinejoin="round" /><circle cx={X(i)} cy={Y(l.y[i])} r="4.5" fill={l.color} stroke="var(--bg)" strokeWidth="2" /></g>)}
        </svg>}
      </div>
    </figure>
  );
}
