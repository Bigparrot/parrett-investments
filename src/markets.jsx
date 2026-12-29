import { useMemo, useState } from 'react';
import { INDEXES, MARKET_SECTORS } from './data/symbols.js';
import { MONTH, change } from './data/closes.js';
import { Price, Change, Spark, Select } from './parts.jsx';
import { Stamp } from './today.jsx';
import { useDirectory, search, link, SIZES } from './directory.js';
import { MODE_TEXT, session, pct, tone } from './market.js';

export function MarketBoard({ q }) {
  const [view, setView] = useState('day'), { word } = session(q);
  const rows = MARKET_SECTORS.map(([t, name]) => ({ t, name, ch: view === 'day' ? (q[t].price / q[t].prev - 1) * 100 : change(t, q[t], MONTH) })).sort((a, b) => b.ch - a.ch);
  const max = Math.max(...rows.map((r) => Math.abs(r.ch)), 0.1);
  return (
    <div className="board">
      <ul className="idx">{INDEXES.map(([t, n]) => <li key={t}><a href={link(t)}><span>{n}<small>{t}</small></span><Spark t={t} v={q[t]} w={92} h={34} /><span className="pr"><Price v={q[t]} /><Change v={q[t]} /></span></a></li>)}</ul>
      <div><div className="split"><h3>Sectors</h3><div className="seg" role="group" aria-label="Sector change over">{[['day', word], ['month', 'Past month']].map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => setView(k)}>{l}</button>)}</div></div>
      <ul className="bars" aria-label={view === 'day' ? `Sector change, ${word}` : 'Sector change over the past month'}>{rows.map((r) => <li key={r.t}><a href={link(r.t)}><span>{r.name}</span><i><b className={tone(r.ch) === 'up' ? 'pos' : 'neg'} style={{ width: (Math.abs(r.ch) / max) * 50 + '%' }} /></i><em className={'num ' + tone(r.ch)}>{pct(r.ch, view === 'day' ? 2 : 1)}</em></a></li>)}</ul></div>
      <p className="small">Prices are for the fund that tracks each index or sector.</p>
    </div>
  );
}

export function Markets({ q, mode }) {
  const { dir, failed } = useDirectory();
  const [find, setFind] = useState(''), [sector, setSector] = useState('all'), [size, setSize] = useState('all'), [kind, setKind] = useState('Stock'), [n, setN] = useState(40);
  const reset = (f) => (v) => { f(v); setN(40); };
  const sectors = useMemo(() => (dir ? [...new Set(dir.list.filter((x) => x.kind === 'Stock' && x.sector).map((x) => x.sector))].sort() : []), [dir]);
  const rows = useMemo(() => {
    if (!dir) return [];
    const base = find.trim() ? search(dir, find, Infinity) : dir.list;
    return base.filter((x) => (kind === 'all' || x.kind === kind) && (sector === 'all' || x.sector === sector) && (size === 'all' || x.size === +size));
  }, [dir, find, sector, size, kind]);
  return (
    <>
      <section className="band"><div className="split"><h1>Markets</h1><Stamp q={q} /></div><MarketBoard q={q} /><p className="small">{MODE_TEXT[mode]}.</p></section>
      <section className="band panel">
        <h2 className="big">Every US-listed stock and fund</h2>
        <div className="tools">
          <label className="sel" htmlFor="m-find"><span>Search</span><input id="m-find" type="search" placeholder="Ticker or company" value={find} onChange={(e) => { reset(setFind)(e.target.value); if (e.target.value && kind === 'Stock') setKind('all'); }} /></label>
          <Select id="m-kind" label="Type" value={kind} onChange={(v) => { reset(setKind)(v); if (v !== 'Stock' && v !== 'all') { setSector('all'); setSize('all'); } }} options={[['all', 'All types'], ['Stock', 'Stocks'], ['ETF', 'Funds (ETFs)'], ['Preferred or note', 'Preferreds and notes'], ['Warrant, unit or right', 'Warrants, units, rights']]} />
          <Select id="m-sector" label="Sector" value={sector} onChange={reset(setSector)} options={[['all', 'All sectors'], ...sectors.map((s) => [s, s])]} />
          <Select id="m-size" label="Company size" value={size} onChange={reset(setSize)} options={[['all', 'Any size'], ['4', 'Mega, $200 billion and up'], ['3', 'Large, $10 to $200 billion'], ['2', 'Mid, $2 to $10 billion'], ['1', 'Small, under $2 billion']]} />
        </div>
        {failed ? <p className="empty">The company list did not load. Refresh the page to try again.</p> : !dir ? <p className="empty">Loading the company list</p> : <>
          <p aria-live="polite">{rows.length.toLocaleString()} {rows.length === 1 ? 'match' : 'matches'}</p>
          {rows.length > 0 && <ul className="dir">{rows.slice(0, n).map((x) => <li key={x.t}><a href={link(x.t)}><b>{x.t}</b><span>{x.name}<small>{x.kind === 'Stock' ? [x.sector, SIZES[x.size] && SIZES[x.size] + ' size'].filter(Boolean).join(', ') || x.ex : x.kind}</small></span><em>{x.ex}</em></a></li>)}</ul>}
          {rows.length > n && <button className="btn alt" onClick={() => setN(n + 80)}>Show more</button>}
          <p className="small">Listings, sectors and company sizes come from US exchange listing files. A brand new listing can still be looked up by typing its ticker in the lookup box on the home page.</p></>}
      </section>
    </>
  );
}
