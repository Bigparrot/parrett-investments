import { useEffect, useRef, useState } from 'react';
import { link, valueLink } from './directory.js';
import { STOCKS, NOTES, WATCHLIST, GROUPS, SECTORS, POSTS, PORTFOLIO, PROFILE, byTicker } from './data/stocks.js';
import { SHARES, entryPrice, totalValue, previousValue, session, usd, pct, tone, DEMO, MODE_TEXT } from './market.js';
import { MarketBoard } from './markets.jsx';
import { Stamp, Movers, TodayNews, Earnings } from './today.jsx';
import { PortfolioChart } from './track.jsx';
import { Price, Change, Spark, CoverageChart, Select, Allocation, Lookup } from './parts.jsx';

const Draft = ({ s }) => (s === 'Draft' ? <span className="draft">Draft</span> : null);
const sectorOptions = [['all', 'All sectors'], ...Object.entries(SECTORS).map(([k, s]) => [k, s.name])];
const tierOptions = [['all', 'All notes'], ['Core', 'Core only'], ['Speculative', 'Speculative only'], ['Watchlist', 'Watchlist only']];

// Today first, then the result since the start next to the S&P 500 over the same days.
function PortfolioFigures({ q }) {
  const total = totalValue(q), day = (total / previousValue(q) - 1) * 100, ret = (total / PORTFOLIO.start - 1) * 100, spy = (q.SPY.price / entryPrice('SPY') - 1) * 100;
  return (
    <div className="figs">
      <p><b className="num">{usd(total, 0)}</b> Value now</p>
      <p><b className={'num ' + tone(day)}>{pct(day)}</b> {session(q).word}</p>
      <p><b className={'num ' + tone(ret)}>{pct(ret)}</b> Since the start</p>
      <p><b className={'num ' + tone(spy)}>{pct(spy)}</b> S&amp;P 500 since the start</p>
    </div>
  );
}

export function Home({ q }) {
  const [find, setFind] = useState('');
  return (
    <>
      <section className="band hero">
        <div className="lead"><h1>Independent research across the US stock market</h1>
          <div><p>Look up any US-listed stock or fund and get the case for it, the case against it and what to watch.</p>
            <Lookup id="home-find" value={find} onChange={setFind} onPick={(t) => { location.hash = link(t); }} /></div></div>
      </section>
      <section className="band panel">
        <div className="split"><h2 className="big">{session(q).word === 'Today' ? "Today's market" : 'The market at the last close'}</h2><Stamp q={q} /></div>
        <MarketBoard q={q} />
        <Movers q={q} />
      </section>
      <TodayNews />
      <section className="band panel rise"><CoverageChart q={q} /></section>
      <section className="band rise">
        <div className="split"><h2 className="big">Model portfolio</h2><a href="#portfolio">See every position</a></div>
        <PortfolioFigures q={q} />
        <Allocation />
      </section>
      <Earnings />
      <section className="band rise">
        <h2 className="big">Stocks in the model portfolio</h2>
        <div className="secs">{Object.entries(GROUPS).map(([k, s]) => (
          <div key={k}><h3><i style={{ background: s.color }} />{s.name}</h3><p>{s.view}</p>
            <ul>{STOCKS.filter((x) => SECTORS[x.sector].group === k).map((x) => <li key={x.t}><a href={link(x.t)}><b>{x.t}</b><Spark t={x.t} v={q[x.t]} w={72} h={26} /><Price v={q[x.t]} /><Change v={q[x.t]} /></a></li>)}</ul></div>))}
          <div><h3>Watchlist</h3><p>Written up, but not in the model portfolio.</p><p className="wl">{WATCHLIST.map((x) => <a key={x.t} href={link(x.t)}>{x.t}</a>)}</p></div></div>
      </section>
      <section className="band rise">
        <h2 className="big">Latest commentary</h2>
        <div className="posts">{POSTS.map((p) => <a key={p.id} href={`#macro-${p.id}`}><span className="meta">{p.date} <Draft s={p.status} /></span><h3>{p.title}</h3><p>{p.body[0]}</p></a>)}</div>
      </section>
    </>
  );
}

export function NoteBody({ s }) {
  return (
    <>
        <p className="meta">{PROFILE.name}, {s.date} <Draft s={s.status} /> {s.weight ? `${s.tier} position, ${s.weight}% of the model portfolio` : 'Watchlist, not in the model portfolio'}</p>
        <p className="thesis">{s.thesis}</p>
        <div className="cases">
          <div><h3>Latest results</h3><p>{s.latest} <a href={s.src} target="_blank" rel="noreferrer">Source</a></p></div>
          <div><h3 className="up">The case for it</h3><ul>{s.bull.map((x) => <li key={x}>{x}</li>)}</ul></div>
          <div><h3 className="down">The case against it</h3><ul>{s.bear.map((x) => <li key={x}>{x}</li>)}</ul></div>
        </div>
        <p className="watch"><b>What to watch</b> {s.watch}</p>
    </>
  );
}

function Note({ s, v, open, onToggle }) {
  const ref = useRef(null);
  return (
    <article className="note" id={'note-' + s.t} ref={ref}>
      <h2><button aria-expanded={open} aria-controls={'b-' + s.t} onClick={onToggle}>
        <b className="tk" style={{ color: SECTORS[s.sector].color }}>{s.t}</b>
        <span className="nm">{s.name}<small>{s.line}</small></span>
        <Spark t={s.t} v={v} />
        <span className="pr"><Price v={v} /><Change v={v} /></span>
        <svg className="chev" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 6l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </button></h2>
      <div className="fold" id={'b-' + s.t} data-open={open} inert={!open}><div><div className="body">
        <NoteBody s={s} />
        <p className="links"><a href={link(s.t)}>Open the {s.t} page</a><a href={valueLink(s.t)}>Value {s.t}</a></p>
      </div></div></div>
    </article>
  );
}

export function Research({ q, sub }) {
  const [sector, setSector] = useState('all'), [tier, setTier] = useState('all'), [find, setFind] = useState('');
  const [open, setOpen] = useState(() => new Set(['NVDA']));
  useEffect(() => {
    const t = sub.toUpperCase(); if (!byTicker[t]) return;
    setSector('all'); setTier('all'); setFind(''); setOpen(new Set([t]));
    const id = setTimeout(() => document.getElementById('note-' + t)?.scrollIntoView({ block: 'start' }), 60);
    return () => clearTimeout(id);
  }, [sub]);
  const list = NOTES.filter((s) => (sector === 'all' || s.sector === sector) && (tier === 'all' || s.tier === tier) && (s.t + ' ' + s.name).toLowerCase().includes(find.trim().toLowerCase()));
  const toggle = (t) => setOpen((o) => { const n = new Set(o); n.has(t) ? n.delete(t) : n.add(t); return n; });
  return (
    <section className="band">
      <h1>Research library</h1>
      <p className="intro">Written notes on the 14 stocks in the model portfolio and 9 on the watchlist. For anything else, use the <a href="#analyst">AI Analyst</a>.</p>
      <div className="tools">
        <label className="sel" htmlFor="find"><span>Search</span><input id="find" type="search" placeholder="Ticker or company" value={find} onChange={(e) => setFind(e.target.value)} /></label>
        <Select id="r-sector" label="Sector" value={sector} onChange={setSector} options={sectorOptions} />
        <Select id="r-tier" label="Position type" value={tier} onChange={setTier} options={tierOptions} />
        <button className="btn alt" onClick={() => setOpen(open.size ? new Set() : new Set(list.map((s) => s.t)))}>{open.size ? 'Close all' : 'Open all'}</button>
      </div>
      {list.map((s) => <Note key={s.t} s={s} v={q[s.t]} open={open.has(s.t)} onToggle={() => toggle(s.t)} />)}
      {!list.length && <p className="empty">No written note matches. The <a href="#analyst">AI Analyst</a> can look up any other US stock or fund.</p>}
    </section>
  );
}

export function Portfolio({ q, mode }) {
  const [sector, setSector] = useState('all'), [sort, setSort] = useState('weight'), [view, setView] = useState('table');
  const total = totalValue(q);
  const rows = STOCKS.filter((s) => sector === 'all' || s.sector === sector).map((s) => { const v = q[s.t], value = SHARES[s.t] * v.price; return { s, v, value, now: (value / total) * 100, ret: (v.price / entryPrice(s.t) - 1) * 100 }; })
    .sort((a, b) => (sort === 'name' ? a.s.t.localeCompare(b.s.t) : sort === 'ret' ? b.ret - a.ret : b.s.weight - a.s.weight));
  return (
    <>
      <section className="band">
        <h1>Model portfolio</h1>
        <PortfolioFigures q={q} />
        <PortfolioChart q={q} />
        <Allocation />
        <p className="small">The portfolio starts at the {PORTFOLIO.inception} close, with no earlier results claimed. It is hypothetical and leaves out dividends, taxes and trading costs. {MODE_TEXT[mode]}.</p>
      </section>
      <section className="band panel">
        <div className="tools">
          <Select id="p-sector" label="Sector" value={sector} onChange={setSector} options={sectorOptions} />
          <Select id="p-sort" label="Sort by" value={sort} onChange={setSort} options={[['weight', 'Largest first'], ['ret', 'Best return first'], ['name', 'Ticker']]} />
          <div className="seg" role="group" aria-label="View">{[['table', 'Table'], ['cards', 'Cards']].map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>{l}</button>)}</div>
        </div>
        {view === 'table' ? (
          <div className="scroll"><table><thead><tr><th>Stock</th><th className="opt">Past month</th><th>Price</th><th className="opt">Entry</th><th>Return</th><th className="opt">Value</th><th>Weight</th></tr></thead>
            <tbody>{rows.map(({ s, v, value, now, ret }) => <tr key={s.t}><td><a href={link(s.t)}><b>{s.t}</b></a><small>{s.name}</small></td><td className="opt"><Spark t={s.t} v={v} /></td><td><Price v={v} /></td><td className="opt num">{usd(entryPrice(s.t))}</td><td className={'num ' + tone(ret)}>{pct(ret)}</td><td className="opt num">{usd(value, 0)}</td><td className="num">{now.toFixed(1)}%</td></tr>)}</tbody></table></div>
        ) : (
          <div className="cards">{rows.map(({ s, v, now, ret }) => <a key={s.t} href={link(s.t)}><span><b>{s.t}</b><small>{s.name}</small></span><Spark t={s.t} v={v} w={200} h={52} /><span className="row"><Price v={v} /><span className={'num ' + tone(ret)}>{pct(ret)}</span></span><small>{now.toFixed(1)}% of portfolio{s.tier === 'Speculative' ? ', speculative' : ''}</small></a>)}</div>
        )}
      </section>
    </>
  );
}

export function Macro({ sub }) {
  useEffect(() => { if (sub) document.getElementById('post-' + sub)?.scrollIntoView(); }, [sub]);
  return (
    <section className="band"><h1>Macro commentary</h1>
      {POSTS.map((p) => <article key={p.id} id={'post-' + p.id} className="post"><p className="meta">{p.date} <Draft s={p.status} /></p><div><h2>{p.title}</h2>{p.body.map((x) => <p key={x}>{x}</p>)}<p className="small">Sources: {p.src.map(([l, u], i) => <span key={u}>{i ? ', ' : ''}<a href={u} target="_blank" rel="noreferrer">{l}</a></span>)}</p></div></article>)}
    </section>
  );
}

export function About() {
  const blanks = [['School and graduation date', PROFILE.school], ['LinkedIn', PROFILE.linkedin], ['Email', PROFILE.email]].filter(([, v]) => v || DEMO);
  return (
    <section className="band about">
      <h1>About {PROFILE.name}</h1>
      <div className="two">
        <div>
          <p className="thesis">I am a finance student in my senior year. I built Parrett Investments to do the work of an equity analyst in public, where anyone can check it.</p>
          <p>Each note gives a reason to own a stock, a reason not to, and the one thing I am watching. The model portfolio records what happened after I wrote it.</p>
          <h2>How it works</h2>
          <ul><li>Company figures come from published results, and each note links to its source.</li><li>The portfolio is hypothetical, starts at $100,000 and is measured from December 28, 2026.</li><li>The AI Analyst writes briefs from market data and recent headlines. It is kept separate from the research notes.</li></ul>
        </div>
        <dl><dt>Certification</dt><dd>Bloomberg Market Concepts</dd><dt>Focus</dt><dd>The whole US market, with a model portfolio across all 11 sectors</dd><dt>Approach</dt><dd>Long-term, buy and hold</dd>
          {blanks.map(([k, v]) => <div key={k}><dt>{k}</dt><dd className={v ? '' : 'blank'}>{v ? (k === 'LinkedIn' ? <a href={v}>{v}</a> : k === 'Email' ? <a href={'mailto:' + v}>{v}</a> : v) : 'To be added'}</dd></div>)}</dl>
      </div>
    </section>
  );
}
