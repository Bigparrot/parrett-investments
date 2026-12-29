import { Fragment, useMemo, useState } from 'react';
import { BLEND, CHANGES, FUNDS, HOLDINGS, INSIDE_VTI, LARGE_NAMES, SLEEVES, START_VALUE, holding } from './data/portfolio.js';
import { label, series, MONTH } from './data/closes.js';
import { START, START_LABEL, offTarget, portfolio, risk } from './ledger.js';
import { MODE_TEXT, pct, session, tone, usd } from './market.js';
import { link } from './directory.js';
import { Price, Change, Select, Spark, Ranges, rangeName } from './parts.jsx';
import { Lines } from './lines.jsx';

const sum = (a, f) => a.reduce((n, x) => n + f(x), 0);

export function Figures({ q }) {
  const p = portfolio(q), word = session(q).word;
  return (
    <div className="figs">
      <p><b className="num">{usd(p.total, 0)}</b> {p.pending ? 'Starting value' : 'Value now'}</p>
      <p><b className={'num ' + tone(p.day)}>{pct(p.day)}</b> {p.pending || p.mixOnly ? `${word}, for this mix` : word}</p>
      {!p.pending && !p.mixOnly && <><p><b className={'num ' + tone(p.ret)}>{pct(p.ret)}</b> Since the start</p>
        <p><b className={'num ' + tone(p.spy)}>{pct(p.spy)}</b> S&amp;P 500</p>
        <p><b className={'num ' + tone(p.blend)}>{pct(p.blend)}</b> {BLEND.VT}/{BLEND.BND} benchmark</p></>}
    </div>
  );
}

export function Mix() {
  return (
    <div className="alloc">{Object.entries(SLEEVES).map(([k, s]) => { const list = HOLDINGS.filter((h) => h.sleeve === k), w = sum(list, (h) => h.weight); return (
      <div key={k} style={{ flexGrow: Math.max(w, 9), flexBasis: 0 }}>
        <div className="blocks">{list.map((h) => <a key={h.t} href={link(h.t)} title={`${h.name}, ${h.weight}%`} aria-label={`${h.name}, ${h.weight}%`} style={{ flexGrow: h.weight, background: s.color }}><span>{h.t}</span></a>)}</div>
        <p><b>{w}%</b> {s.name}</p>
      </div>); })}
    </div>
  );
}

function Growth({ q }) {
  const p = portfolio(q), [range, setRange] = useState(MONTH);
  const from = (k) => p.curve.map((c) => (c[k] / START_VALUE - 1) * 100);
  if (p.curve.length > 5) return <Lines title="Results since the start" label="Portfolio, S&P 500 and benchmark results." days={p.curve.map((c) => c.day)} lines={[{ name: 'Portfolio', color: '#e9eff1', y: from('value') }, { name: 'S&P 500', color: '#7fb4e6', y: from('spy') }, { name: 'Benchmark', color: '#d9b66a', y: from('blend') }]} />;
  // Until there is a week of results, show how each part of the mix has moved.
  const parts = [['US stocks', 'VTI', '#7fb4e6'], ['International', 'VXUS', '#e6a08f'], ['Bonds', 'BND', '#d9b66a']].map(([name, t, color]) => { const s = series(t, q[t], range); return { name, color, days: s.days, y: s.y.map((v) => (v / s.y[0] - 1) * 100) }; });
  return <><Lines title={`The three biggest building blocks, ${rangeName(range)}`} label="US stocks, international stocks and bonds." days={parts[0].days} lines={parts}><Ranges n={range} set={setRange} /></Lines>
    <p className="small">This becomes a chart of the portfolio against its benchmarks after its first week of results. These lines show the market and are not portfolio results.</p></>;
}

function Exposure() {
  const vti = holding.VTI.weight / 100;
  const rows = [...new Set([...Object.keys(INSIDE_VTI), ...HOLDINGS.filter((h) => h.stock).map((h) => h.t)])].map((t) => ({ t, name: holding[t]?.name || LARGE_NAMES[t], direct: holding[t]?.weight || 0, inside: (INSIDE_VTI[t] || 0) * vti })).sort((a, b) => b.direct + b.inside - a.direct - a.inside).slice(0, 8);
  const max = rows[0].direct + rows[0].inside;
  return (
    <div><h2>What the portfolio really owns</h2><p className="mute">Index funds hold big companies too, so the true exposure to each one is larger than the position alone.</p>
      <p className="keys small"><span><i style={{ background: SLEEVES.stocks.color }} />Bought directly</span><span><i style={{ background: SLEEVES.index.color }} />Inside VTI</span></p>
      <ul className="own">{rows.map((r) => <li key={r.t}><a href={link(r.t)}><span>{r.name}</span><i>{r.direct > 0 && <b style={{ width: (r.direct / max) * 100 + '%', background: SLEEVES.stocks.color }} />}<b style={{ width: (r.inside / max) * 100 + '%', background: SLEEVES.index.color }} /></i><em className="num">{(r.direct + r.inside).toFixed(1)}%</em></a></li>)}</ul>
      <p className="small">Uses VTI's largest holdings on October 31, 2026. VXUS and SCHD are left out, so some totals are slightly low.</p></div>
  );
}

function Risk({ q }) {
  const r = useMemo(() => risk(q), [q]), cost = sum(FUNDS, (f) => f.weight * f.cost) / 100, income = sum(FUNDS, (f) => f.weight * f.income) / 100;
  const row = (name, a, b, help) => <tr><td>{name}<small>{help}</small></td><td className="num">{a}</td><td className="num">{b}</td></tr>;
  return (
    <div><h2>Risk, cost and income</h2>
      <div className="scroll"><table><thead><tr><th>Past {r.days} trading days</th><th>This mix</th><th>S&amp;P 500</th></tr></thead><tbody>
        {row('Typical daily move', r.swing.toFixed(2) + '%', r.swingSpy.toFixed(2) + '%', 'One standard deviation of daily changes')}
        {row('Biggest drop', pct(r.worst, 1), pct(r.worstSpy, 1), 'From a high point to the next low')}
        {row('Beta', r.beta.toFixed(2), '1.00', 'The move to expect when the S&P 500 moves 1')}
      </tbody></table></div>
      <p>The funds cost about <b>{usd((START_VALUE * cost) / 100, 0)} a year</b> on {usd(START_VALUE, 0)} and pay roughly <b>{usd((START_VALUE * income) / 100, 0)} a year</b> in dividends and interest.</p>
      <p className="small">Risk is worked out by applying today's mix to past prices, so it describes the mix and is not a result it earned. A short period can make a portfolio look safer or riskier than it is. Income uses the yields on December 29, 2026.</p></div>
  );
}

export function Portfolio({ q, mode }) {
  const [sort, setSort] = useState('sleeve'), [view, setView] = useState('table'), p = portfolio(q), off = p.rows.filter(offTarget);
  const order = { sleeve: () => 0, weight: (a, b) => b.now - a.now, day: (a, b) => b.v.price / b.v.prev - a.v.price / a.v.prev, ret: (a, b) => b.ret - a.ret }[sort], rows = [...p.rows].sort(order);
  const line = (r) => <tr key={r.h.t}><td><a href={link(r.h.t)}><b>{r.h.t}</b></a><small>{r.h.name}</small></td><td className="opt"><Spark t={r.h.t} v={r.v} /></td><td><Price v={r.v} /><small><Change v={r.v} /></small></td>
    <td className={'opt num ' + tone(r.ret)}>{r.entry ? pct(r.ret) : 'New'}{r.entry && <small>from {usd(r.entry)}</small>}</td><td className="opt num">{usd(r.value, 0)}</td><td className="num">{r.now.toFixed(1)}%<small>target {r.h.weight}%</small></td></tr>;
  return (
    <>
      <section className="band">
        <div className="lead"><h1>Model portfolio</h1><p>Index funds do most of the work. Around them sit bonds, cash and gold for balance, and small positions in single companies, each with a written note.</p></div>
        <Figures q={q} />
        <Mix />
        {p.pending && <p className="empty">This mix starts at the {START_LABEL} close. Results count from there, with no earlier gains claimed.</p>}
        <Growth q={q} />
      </section>
      <section className="band panel">
        <h2 className="big">Holdings</h2>
        <div className="tools">
          <Select id="p-sort" label="Sort by" value={sort} onChange={setSort} options={[['sleeve', 'Part of the portfolio'], ['weight', 'Largest first'], ['day', 'Best today first'], ['ret', 'Best return first']]} />
          <div className="seg" role="group" aria-label="View">{[['table', 'Table'], ['cards', 'Cards']].map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>{l}</button>)}</div>
        </div>
        {view === 'table' ? <div className="scroll"><table><thead><tr><th>Holding</th><th className="opt">Past month</th><th>Price</th><th className="opt">Return</th><th className="opt">Value</th><th>Weight</th></tr></thead>
          <tbody>{sort === 'sleeve' ? Object.entries(SLEEVES).map(([k, s]) => { const l = rows.filter((r) => r.h.sleeve === k); return <Fragment key={k}><tr className="part"><th colSpan={6} scope="rowgroup"><i style={{ background: s.color }} />{s.name}, {sum(l, (r) => r.now).toFixed(0)}%</th></tr>{l.map(line)}</Fragment>; }) : rows.map(line)}</tbody></table></div>
          : <div className="cards">{rows.map((r) => <a key={r.h.t} href={link(r.h.t)}><span><b>{r.h.t}</b><small>{r.h.name}</small></span><Spark t={r.h.t} v={r.v} w={200} h={52} /><span className="row"><Price v={r.v} /><Change v={r.v} /></span><small>{r.now.toFixed(1)}% of the portfolio</small></a>)}</div>}
      </section>
      <section className="band"><div className="two even"><Exposure /><Risk q={q} /></div></section>
      <section className="band panel">
        <h2 className="big">How it is run</h2>
        <div className="secs">{Object.entries(SLEEVES).map(([k, s]) => <div key={k}><h3><i style={{ background: s.color }} />{s.name}</h3><p>{s.why}</p></div>)}
          <div><h3>Rebalancing</h3><p>The plan is to check once a quarter, and to act if VTI drifts 5 points from its target or a smaller holding drifts by a quarter of its target. {off.length ? `Due for a look: ${off.map((r) => r.h.t).join(', ')}.` : 'Everything is within its range right now.'}</p></div></div>
        <h2>Changes</h2>
        <ul className="log">{[...CHANGES].reverse().map((c) => <li key={c.date}><b>{label(c.date, true)}</b><span>{c.title}. {c.why}</span></li>)}</ul>
        <p className="small">Hypothetical and for education. It holds no real money and is not advice to buy anything. Results use prices only, so they leave out dividends, interest, taxes and trading costs. The benchmark is {BLEND.VT}% world stocks (VT) and {BLEND.BND}% US bonds (BND). {MODE_TEXT[mode]}.</p>
      </section>
    </>
  );
}
export { START };
