import { useEffect, useState } from 'react';
import { ALL, LAST_DAY, MONTH, series } from './data/closes.js';
import { SECTORS, byTicker } from './data/stocks.js';
import { holding } from './data/portfolio.js';
import { START_LABEL, position } from './ledger.js';
import { compareLink } from './compare.jsx';
import { previewLink } from './earnings.jsx';
import { DEMO, usd, pct, tone, session, useWidth } from './market.js';
import { useDirectory, SIZES, fromHash, link, briefLink, valueLink } from './directory.js';
import { askApi, Facts } from './analyst.jsx';
import { NewsList } from './news.jsx';
import { useToday, fullDay } from './today.jsx';
import { NoteBody } from './pages.jsx';
import { Lookup, Price, Change, Ranges, rangeName } from './parts.jsx';

// Price and key figures from /api/stock, tried again quietly if the call limit is reached.
export function useFacts(ticker) {
  const [state, set] = useState({ facts: null, err: '' });
  useEffect(() => {
    set({ facts: null, err: '' });
    if (!ticker || DEMO) return;
    const c = new AbortController(); let timer;
    const load = (tries) => askApi('stock', ticker, c.signal).then((facts) => set({ facts, err: '' }), (e) => {
      if (c.signal.aborted) return;
      set({ facts: null, err: e.message });
      if (tries && !/^(No price|Enter)/.test(e.message)) timer = setTimeout(load, 20000, tries - 1);
    });
    load(3);
    return () => { c.abort(); clearTimeout(timer); };
  }, [ticker]);
  return state;
}

function niceTicks(lo, hi) {
  const raw = (hi - lo || 1) / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].find((n) => n * mag >= raw) * mag;
  const out = []; for (let v = Math.ceil(lo / step) * step; v <= hi + step / 1e6; v += step) out.push(v);
  return { ticks: out, d: step >= 1 && step % 1 === 0 ? 0 : 2 };
}

function PriceChart({ t, name, v }) {
  const [range, setRange] = useState(MONTH), { y, days } = series(t, v, range), price = y.at(-1);
  const [hover, setHover] = useState(null);
  const [ref, w] = useWidth();
  const h = w < 560 ? 260 : 340, L = 58, R = 16, T = 14, B = 30, n = y.length - 1;
  const lo = Math.min(...y), hi = Math.max(...y), pad = (hi - lo || hi * 0.02) * 0.08, a = lo - pad, b = hi + pad;
  const X = (i) => L + (i / n) * (w - L - R), Y = (v) => T + ((b - v) / (b - a)) * (h - T - B);
  const { ticks, d } = niceTicks(a, b), i = Math.min(hover ?? n, n), ch = (y[i] / y[0] - 1) * 100;
  const color = price >= y[0] ? 'var(--up)' : 'var(--down)';
  const xt = [0, 1, 2, 3].map((k) => Math.round((k / 3) * n));
  const move = (e) => { const r = e.currentTarget.getBoundingClientRect(); setHover(Math.max(0, Math.min(n, Math.round(((e.clientX - r.left - L) / (w - L - R)) * n)))); };
  const key = (e) => { const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); setHover(Math.max(0, Math.min(n, i + s))); } };
  return (
    <figure className="cov">
      <figcaption><h2>Price over the {rangeName(range)}</h2><Ranges n={range} set={setRange} /><p className="read"><span>{days[i]}</span> <b className="num">{usd(y[i])}</b> <b className={'num ' + tone(ch)}>{pct(ch, 1)}</b></p></figcaption>
      <div ref={ref} className="plot" tabIndex={0} role="group" aria-label={`${name} price chart. Use the left and right arrow keys to read each day.`} onPointerMove={move} onPointerLeave={() => setHover(null)} onKeyDown={key} onBlur={() => setHover(null)}>
        {w > 0 && <svg width={w} height={h} role="img" aria-label={`${name} went from ${usd(y[0])} on ${days[0]} to ${usd(price)}, ${pct((price / y[0] - 1) * 100, 1)}.`}>
          {ticks.map((v) => <g key={v}><line x1={L} x2={w - R} y1={Y(v)} y2={Y(v)} stroke="var(--line)" /><text x={L - 8} y={Y(v) + 4} textAnchor="end">{usd(v, d)}</text></g>)}
          {xt.map((k, j) => <text key={j} x={X(k)} y={h - 8} textAnchor={j === 0 ? 'start' : j === 3 ? 'end' : 'middle'}>{days[k]}</text>)}
          <path d={y.map((v, k) => `${k ? 'L' : 'M'}${X(k).toFixed(1)},${Y(v).toFixed(1)}`).join('')} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
          {hover != null && <line x1={X(i)} x2={X(i)} y1={T} y2={h - B} stroke="var(--mute)" />}
          <circle cx={X(i)} cy={Y(y[i])} r="5" fill={color} stroke="var(--bg)" strokeWidth="2" />
        </svg>}
      </div>
      <details><summary>Prices by day</summary><div className="scroll tall"><table><thead><tr><th>Day</th><th>Price</th></tr></thead><tbody>{y.map((c, k) => <tr key={k}><td>{days[k]}</td><td className="num">{usd(c)}</td></tr>).reverse()}</tbody></table></div></details>
    </figure>
  );
}

function Range({ label, lo, hi, price }) {
  if (!(hi > lo)) return null;
  const at = Math.max(0, Math.min(100, ((price - lo) / (hi - lo)) * 100));
  return <div className="range"><p>{label}</p><i><b style={{ left: at + '%' }} /></i><p className="row num"><span>{usd(lo)}</span><span>{usd(hi)}</span></p></div>;
}

const ownText = (r, t) => <p>{r.entry ? <>The model portfolio holds {usd(r.value, 0)} of {t}, or {r.now.toFixed(1)}%, at an average price of {usd(r.entry)}. It is <span className={'num ' + tone(r.ret)}>{pct(r.ret)}</span> since then.</> : <>The model portfolio buys {usd(r.value, 0)} of {t}, or {r.h.weight}%, at the {START_LABEL} close.</>}</p>;

export function Stock({ q, sub }) {
  const ticker = fromHash(sub), note = byTicker[ticker], { dir } = useDirectory(), known = dir?.map.get(ticker);
  const { facts, err } = useFacts(ticker), next = useToday().earnings?.find((e) => e.ticker === ticker);
  const [find, setFind] = useState('');
  const go = (t) => { setFind(''); location.hash = link(t); };
  const look = <Lookup id="stock-find" label="Look up another stock or fund" value={find} onChange={setFind} onPick={go} />;
  if (!ticker) return <section className="band"><h1>Look up a stock</h1>{look}</section>;
  const name = note?.name || known?.name || facts?.name || ticker;
  const v = q[ticker]?.live || !facts ? q[ticker] : { live: true, price: facts.price, prev: facts.prevClose, n: 0 };
  const missing = !facts && /^(No price|Enter)/.test(err);
  const own = position(q, ticker), fund = holding[ticker] && !note;
  return (
    <>
      <section className="band">
        <div className="stockhead">
          <div><h1>{name} <small>{ticker}</small></h1>
            <p className="small">{known ? [known.kind === 'Stock' ? '' : known.kind, known.sector, known.industry, SIZES[known.size] && SIZES[known.size] + ' size company', known.ex].filter(Boolean).join(', ') : note ? SECTORS[note.sector].name : ''}</p></div>
          {v && <p className="now"><b><Price v={v} /></b> <Change v={v} /> <span>{!v.live ? 'at the ' + LAST_DAY + ' close' : session(q).word === 'Today' ? 'today' : 'at the last close'}</span></p>}
        </div>
        {next && <p>Next earnings report expected <b>{fullDay(next.date)}</b>{next.when && `, ${next.when}`}. <a href={previewLink(ticker)}>Read the preview</a></p>}
        {facts && <Facts f={facts} brief />}
        {err && <p className="empty" role="alert">{missing ? `${err} Check the ticker and try again.` : 'Key figures are busy right now. This will try again shortly.'}</p>}
        {!missing && <p className="acts"><a className="btn" href={briefLink(ticker)}>Write an AI brief</a><a className="btn alt" href={valueLink(ticker)}>Value this stock</a><a className="btn alt" href={compareLink(ticker)}>Compare</a></p>}
        {ALL[ticker] ? <PriceChart key={ticker} t={ticker} name={name} v={v} /> : facts && <div className="ranges">
          <Range label="Where the price sits in today's range" lo={facts.dayLow} hi={facts.dayHigh} price={facts.price} />
          <Range label="Where the price sits in its 52-week range" lo={facts.low52} hi={facts.high52} price={facts.price} />
          <p className="small">Daily price charts are available for the {Object.keys(ALL).length} stocks and funds this site follows.</p></div>}
      </section>
      {fund && own && <section className="band panel"><h2 className="big">Role in the portfolio</h2><p className="thesis">{holding[ticker].role}.</p>{ownText(own, ticker)}<p><a href="#portfolio">See the whole portfolio</a></p></section>}
      {note && <section className="band panel"><h2 className="big">Research note</h2>
{own && ownText(own, ticker)}
        <div className="notebody"><NoteBody s={note} /></div></section>}
      {!missing && <section className="band"><h2 className="big">Recent headlines</h2><NewsList key={ticker} ticker={ticker} name={name} /><p className="small">Headlines come from Finnhub and open on the publisher's site.</p></section>}
      <section className="band panel">{look}</section>
    </>
  );
}
