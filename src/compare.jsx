import { useEffect, useState } from 'react';
import { ALL, MONTH, series } from './data/closes.js';
import { DEMO, pct, tone, usd } from './market.js';
import { useDirectory, fromHash, link, valueLink } from './directory.js';
import { useFacts } from './stock.jsx';
import { odd } from './model.js';
import { Lookup, Ranges, rangeName } from './parts.jsx';
import { Lines } from './lines.jsx';

const slug = (t) => t.toLowerCase().replaceAll('.', '-');
export const compareLink = (a, b = '') => `#compare-${slug(a)}_${slug(b)}`;
const PAIRS = [['NVDA', 'AMD'], ['KO', 'PEP'], ['JPM', 'BAC'], ['VOO', 'VTI'], ['LLY', 'NVO']];
const COLORS = ['#7fb4e6', '#e6a08f'];
const cap = (m) => (m >= 1e6 ? `$${(m / 1e6).toFixed(2)} trillion` : m >= 1e3 ? `$${(m / 1e3).toFixed(1)} billion` : `$${m.toFixed(0)} million`);
const one = (n) => n.toFixed(1), percent = (n) => pct(n, 1).replace('+', '');
// [label, value, how to show it, which side is better: 1 higher, -1 lower, 0 neither, what it means]
const ROWS = [
  ['Price', (f) => f.price, usd, 0], ['Today', (f) => f.changePercent, (n) => pct(n), 0], ['Market value', (f) => f.marketCapMillions, cap, 0],
  ['Price to earnings', (f) => (f.pe > 0 ? f.pe : null), one, -1, 'What you pay for $1 of yearly profit'],
  ['Price to sales', (f) => f.salesMultiple, one, -1, 'What you pay for $1 of yearly sales'],
  ['Sales growth, past year', (f) => (odd(f).growth ? null : f.revenueGrowthPercent), percent, 1], ['Profit margin', (f) => (odd(f).margin ? null : f.netMarginPercent), percent, 1, 'Profit kept from each $1 of sales'],
  ['Dividend yield', (f) => f.dividendYield, (n) => n.toFixed(2) + '%', 1], ['Beta', (f) => f.beta, (n) => n.toFixed(2), 0, 'Above 1 swings more than the market'],
  ['Position in 52-week range', (f) => (f.low52 != null && f.high52 > f.low52 ? ((f.price - f.low52) / (f.high52 - f.low52)) * 100 : null), (n) => Math.round(n) + '%', 0, '0% is the low and 100% is the high'],
];

export function Compare({ q, sub }) {
  const [a, b] = [...sub.split('_'), ''].map(fromHash), { dir } = useDirectory(), [range, setRange] = useState(MONTH);
  const [ia, setA] = useState(a), [ib, setB] = useState(b), fa = useFacts(a), fb = useFacts(b);
  useEffect(() => { setA(a); setB(b); }, [a, b]);
  const go = (x, y) => { location.hash = compareLink(x, y); }, name = (t, f) => dir?.map.get(t)?.name || f.facts?.name || t;
  const both = fa.facts && fb.facts, F = [fa.facts, fb.facts];
  const wins = both ? ROWS.map(([label, get, , better]) => { const [x, y] = F.map(get); return better && x != null && y != null && x !== y ? { label, side: (x - y) * better > 0 ? 0 : 1 } : null; }) : [];
  const has = (l) => wins.find((w) => w?.label === l)?.side, T = [a, b], say = [];
  const points = [[], []], add = (label, text) => { const s = has(label); if (s != null) points[s].push(text); };
  add('Price to earnings', 'is cheaper for its earnings'); add('Sales growth, past year', 'is growing sales faster'); add('Profit margin', 'keeps more of each dollar of sales as profit');
  points.forEach((l, i) => { if (l.length) say.push(`${T[i]} ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]}.`); });
  const chart = a && b && a !== b && ALL[a] && ALL[b] && T.map((t, i) => { const s = series(t, q[t], range); return { name: t, color: COLORS[i], days: s.days, y: s.y.map((v) => (v / s.y[0] - 1) * 100) }; });
  const bad = [[a, fa], [b, fb]].filter(([, f]) => f.err);
  return (
    <section className="band">
      <h1>Compare two stocks</h1><p className="intro">Put any two US-listed stocks or funds side by side.</p>
      <div className="pair"><Lookup id="c-a" label="First" value={ia} onChange={setA} onPick={(t) => go(t, b)} button="Set" /><Lookup id="c-b" label="Second" value={ib} onChange={setB} onPick={(t) => go(a, t)} button="Set" /></div>
      {!(a && b) && <div className="chips"><span className="small">Try a pair</span>{PAIRS.map(([x, y]) => <button key={x} onClick={() => go(x, y)}>{x} and {y}</button>)}</div>}
      {a && b && (a === b ? <p className="empty">Pick two different tickers to compare them.</p> : DEMO ? <p className="empty">Comparisons need live company figures, so they work on the live site.</p> : <>
        {say.length > 0 && <p className="thesis">{say.join(' ')}</p>}
        {bad.map(([t, f]) => <p key={t} className="empty" role="alert">{/^(No price|Enter)/.test(f.err) ? f.err : `Figures for ${t} are busy right now. This will try again shortly.`}</p>)}
        {!both && !bad.length && <p className="wait"><i />Loading both companies</p>}
        {(fa.facts || fb.facts) && <div className="scroll"><table className="versus"><thead><tr><th>Measure</th>{T.map((t, i) => <th key={t}><a href={link(t)}><i style={{ background: COLORS[i] }} /><b>{t}</b><small>{name(t, [fa, fb][i])}</small></a></th>)}</tr></thead>
          <tbody>{ROWS.map(([label, get, show, , help], r) => <tr key={label}><td>{label}{help && <small>{help}</small>}</td>{F.map((f, i) => { const v = f && get(f); return <td key={i} className={'num' + (label === 'Today' && v != null ? ' ' + tone(v) : '')}>{v == null ? <span className="mute">{f ? 'Not available' : ''}</span> : wins[r]?.side === i ? <b className="win">{show(v)}</b> : show(v)}</td>; })}</tr>)}</tbody></table></div>}
        {both && <p className="small">A green box marks the lower price for earnings and sales, or the higher growth, margin and dividend. Better on one measure doesn't make a better investment. Figures from Finnhub that look distorted are left out.</p>}
        {chart ? <Lines title={`Price change over the ${rangeName(range)}`} label={`${a} against ${b}.`} days={chart[0].days} lines={chart}><Ranges n={range} set={setRange} /></Lines> : both && <p className="small">A price chart appears when both are among the {Object.keys(ALL).length} stocks and funds this site follows.</p>}
        <p className="links">{T.map((t) => <a key={t} href={valueLink(t)}>Value {t}</a>)}</p></>)}
    </section>
  );
}
