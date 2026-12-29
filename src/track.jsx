import { STOCKS, PORTFOLIO } from './data/stocks.js';
import { sinceStart } from './data/closes.js';
import { SHARES, pct, useWidth } from './market.js';

// The model portfolio next to the S&P 500, both from 0% at the start. Appears after a week of results.
export function PortfolioChart({ q }) {
  const [ref, w] = useWidth();
  const spy = sinceStart('SPY', q.SPY), all = STOCKS.map((s) => [SHARES[s.t], sinceStart(s.t, q[s.t]).y]), n = Math.min(spy.y.length, ...all.map((a) => a[1].length)) - 1;
  if (n < 5) return <p className="small" ref={ref}>A chart of the portfolio against the S&amp;P 500 appears here after its first week of results.</p>;
  const mine = Array.from({ length: n + 1 }, (_, i) => (all.reduce((t, [sh, y]) => t + sh * y[i], 0) / PORTFOLIO.start - 1) * 100), index = spy.y.slice(0, n + 1).map((v) => (v / spy.y[0] - 1) * 100);
  const flat = [...mine, ...index], lo = Math.min(...flat, 0), hi = Math.max(...flat, 0), pad = (hi - lo || 1) * 0.1, a = lo - pad, b = hi + pad;
  const h = 300, L = 52, R = 104, T = 12, B = 30, X = (i) => L + (i / n) * (w - L - R), Y = (v) => T + ((b - v) / (b - a)) * (h - T - B);
  const step = [0.5, 1, 2, 5, 10, 20, 50].find((s) => (b - a) / s <= 6) || 100, ticks = []; for (let v = Math.ceil(a / step) * step; v <= b; v += step) ticks.push(v);
  let ya = Y(mine[n]), yb = Y(index[n]); if (Math.abs(ya - yb) < 18) { const m = (ya + yb) / 2, s = ya <= yb ? -9 : 9; ya = m + s; yb = m - s; }
  const line = (y, color) => <><path d={y.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('')} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" /><circle cx={X(n)} cy={Y(y[n])} r="4.5" fill={color} /></>;
  return (
    <figure className="cov"><figcaption><h2>Portfolio against the S&amp;P 500</h2></figcaption>
      <div ref={ref} className="plot">{w > 0 && <svg width={w} height={h} role="img" aria-label={`The portfolio is ${pct(mine[n], 1)} and the S&P 500 is ${pct(index[n], 1)} since the start.`}>
        {ticks.map((v) => <g key={v}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeWidth={v ? 1 : 2} /><text x={L - 8} y={Y(v) + 4} textAnchor="end">{pct(v, step < 1 ? 1 : 0)}</text></g>)}
        {[0, n].map((k) => <text key={k} x={X(k)} y={h - 8} textAnchor={k ? 'end' : 'start'}>{spy.days[k]}</text>)}
        {line(index, '#7fb4e6')}{line(mine, '#e9eff1')}
        <text x={w - R + 12} y={ya + 4} className="tag" style={{ fontSize: 14 }}>Portfolio</text><text x={w - R + 12} y={yb + 4} className="tag" style={{ fontSize: 14 }}>S&amp;P 500</text>
      </svg>}</div></figure>
  );
}
