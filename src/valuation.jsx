import { useEffect, useState } from 'react';
import { DEMO, usd, pct, tone } from './market.js';
import { useDirectory, fromHash, link, valueLink } from './directory.js';
import { useFacts } from './stock.jsx';
import { Lookup } from './parts.jsx';
import { YEARS, base, defaults, project, value, neededGrowth, odd } from './model.js';

const FIELDS = [
  ['growth', 'Sales growth a year', -20, 60, 1, '%', 'How fast sales grow, on average, for five years.'],
  ['margin', 'Profit margin in year five', 1, 60, 0.5, '%', 'The share of each sales dollar kept as profit.'],
  ['multiple', 'Price to earnings in year five', 5, 60, 1, 'x', 'What investors pay for a dollar of profit by then.'],
  ['ret', 'Return you want each year', 4, 20, 0.5, '%', 'Higher for riskier companies. It lowers the value today.'],
  ['shares', 'Change in share count a year', -5, 10, 0.5, '%', 'Below zero for buybacks, above zero for new shares.'],
];

function Field({ f: [k, label, min, max, step, unit, help], v, set }) {
  const [text, setText] = useState(String(v));
  useEffect(() => setText(String(v)), [v]);
  const commit = () => { const n = parseFloat(text); if (Number.isFinite(n)) { const c = Math.min(max, Math.max(min, n)); set(k, c); setText(String(c)); } else setText(String(v)); };
  return (
    <div className="field"><label htmlFor={'v-' + k}>{label}</label>
      <span className="amt"><input id={'v-' + k} inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} aria-describedby={'h-' + k} />{unit}</span>
      <input type="range" min={min} max={max} step={step} value={v} aria-label={label} onChange={(e) => set(k, +e.target.value)} />
      <small id={'h-' + k}>{help}</small></div>
  );
}

function Model({ f, ticker, name }) {
  const b = base(f), start = defaults(f), o = odd(f);
  const [a, setA] = useState(start);
  const set = (k, v) => setA((o) => ({ ...o, [k]: v }));
  const now = value(b.sales, a), gap = (now / f.price - 1) * 100, rows = project(b.sales, a), need = neededGrowth(b.sales, a, f.price) * 100;
  const yearly = ((rows.at(-1).price / f.price) ** (1 / YEARS) - 1) * 100;
  const gs = [-10, -5, 0, 5, 10].map((d) => a.growth + d), ms = [-5, 0, 5].map((d) => a.margin + d).filter((m) => m > 0);
  return (
    <>
      {(o.growth || o.margin) && <p className="empty"><b>Check these figures first.</b> Finnhub reports {[o.growth && `sales growth of ${f.revenueGrowthPercent.toFixed(0)}%`, o.margin && `a profit margin of ${f.netMarginPercent.toFixed(0)}%`].filter(Boolean).join(' and ')} for {ticker}. Numbers this high often come from a merger, a one-time gain or a reporting quirk. The tool starts from {[o.growth && '5% growth', o.margin && 'a 10% margin'].filter(Boolean).join(' and ')} instead, so set your own from the company's results.</p>}
      <div className="model">
        <div className="fields"><h2>Your assumptions</h2>{FIELDS.map((x) => <Field key={x[0]} f={x} v={a[x[0]]} set={set} />)}
          <button className="btn alt" onClick={() => setA(start)}>Reset</button></div>
        <div className="result" aria-live="polite">
          <div className="figs"><p><b className="num">{usd(now)}</b> Value today on these assumptions</p><p><b className="num">{usd(f.price)}</b> Current price</p></div>
          <p className="thesis">{Math.abs(gap) < 5 ? 'These assumptions put the value close to the current price.' : <>These assumptions put the value <span className={tone(gap)}>{Math.abs(gap).toFixed(0)}% {gap > 0 ? 'above' : 'below'}</span> the current price.</>}</p>
          <p><b>What the price assumes.</b> With your other inputs unchanged, sales would need to {need >= 0 ? 'grow' : 'shrink'} about {Math.abs(need).toFixed(0)}% a year for five years to justify {usd(f.price)}.{f.revenueGrowthPercent != null && !o.growth && ` Over the past year they ${f.revenueGrowthPercent >= 0 ? 'grew' : 'shrank'} ${Math.abs(f.revenueGrowthPercent).toFixed(0)}%.`}</p>
          <p><b>If you buy at today's price</b> and these assumptions come true, the stock returns about <span className={'num ' + tone(yearly)}>{pct(yearly, 1)}</span> a year before dividends.</p>
          <h3>Year by year, per share</h3>
          <div className="scroll"><table><thead><tr><th>Year</th><th>Sales</th><th>Margin</th><th>Profit</th></tr></thead><tbody>{rows.map((r) => <tr key={r.year}><td>{r.year || 'Now'}</td><td className="num">{usd(r.sales)}</td><td className="num">{r.margin.toFixed(1)}%</td><td className="num">{usd(r.profit)}</td></tr>)}</tbody></table></div>
        </div>
      </div>
      <div><h2>Value today if growth or margin is different</h2>
        <div className="scroll"><table className="sens"><thead><tr><th>Sales growth</th>{ms.map((m) => <th key={m}>{m.toFixed(1)}% margin</th>)}</tr></thead>
          <tbody>{gs.map((g) => <tr key={g}><td className="num">{g}% a year</td>{ms.map((m) => { const x = value(b.sales, { ...a, growth: g, margin: m }), c = (x / f.price - 1) * 100; return <td key={m} className="num" aria-current={g === a.growth && m === a.margin ? 'true' : undefined}>{usd(x)}<small className={tone(c)}>{pct(c, 0)} vs. price</small></td>; })}</tr>)}</tbody></table></div></div>
      {!b.profitable && <p className="empty">{name} is not profitable right now, so the margin here is a placeholder of {start.margin}% and not a company figure. Results for companies like this swing widely with small changes.</p>}
      <p className="small">Sales per share are worked out from {ticker}'s price and valuation ratios on Finnhub over the past 12 months. The starting assumptions are simple defaults, not forecasts: growth is last year's rate held between 0% and 25%, and price to earnings is held between 10 and 25. The margin moves in even steps from today's to yours. Dividends, debt and cash are left out. This model suits banks, insurers and property companies less well. It is for learning and is not investment advice.</p>
    </>
  );
}

const TRY = ['NVDA', 'AMZN', 'PG', 'CAT', 'IONQ'];
export function Valuation({ sub }) {
  const ticker = fromHash(sub), { dir } = useDirectory(), known = dir?.map.get(ticker);
  const [input, setInput] = useState(ticker), { facts, err } = useFacts(ticker);
  useEffect(() => setInput(ticker), [ticker]);
  const go = (t) => { location.hash = valueLink(t); }, name = known?.name || facts?.name || ticker;
  const fund = known && known.kind !== 'Stock', ok = facts && !fund && base(facts);
  return (
    <section className="band">
      <h1>Valuation tool</h1>
      <p className="intro">Estimate what a stock is worth from your own view of its growth and profit, then compare that with its price.</p>
      <Lookup id="value-find" value={input} onChange={setInput} onPick={go} button="Value it" />
      {!ticker && <div className="chips"><span className="small">Try one</span>{TRY.map((t) => <button key={t} onClick={() => go(t)}>{t}</button>)}</div>}
      {ticker && <div className="brief">
        <h2>{name} <small>{ticker}</small></h2><p className="links"><a href={link(ticker)}>Open the {ticker} page</a></p>
        {DEMO ? <p className="empty">The valuation tool needs live company figures, so it works on the live site.</p>
          : ok ? <Model key={ticker} f={facts} ticker={ticker} name={name} />
          : fund ? <p className="empty">{ticker} is not a common stock, so this model does not apply. Try a company instead.</p>
          : facts ? <p className="empty">Finnhub has no sales figures for {ticker}, so it can't be valued this way.</p>
          : err ? <p className="empty" role="alert">{/^(No price|Enter)/.test(err) ? err : 'Company figures are busy right now. This will try again shortly.'}</p>
          : <p className="wait"><i />Loading company figures</p>}
      </div>}
    </section>
  );
}
