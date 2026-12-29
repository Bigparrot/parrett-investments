import { createContext, useContext, useEffect, useState } from 'react';
import { NOTES, byTicker } from './data/stocks.js';
import { DEMO, session } from './market.js';
import { askApi } from './analyst.jsx';
import { link } from './directory.js';
import { Price, Change, Spark } from './parts.jsx';

const Ctx = createContext({});
export const useToday = () => useContext(Ctx);
export function TodayProvider({ children }) {
  const [d, set] = useState({});
  useEffect(() => {
    if (DEMO) return;
    const put = (j) => set((o) => ({ ...o, ...j, brief: j.brief || o.brief }));
    let timer; const c = new AbortController();
    const load = (tries) => { clearTimeout(timer); askApi('today', '', c.signal).then((j) => { put(j); timer = setTimeout(load, j.brief ? 18e5 : 9e4, 3); }, () => { if (tries && !c.signal.aborted) timer = setTimeout(load, 65000, tries - 1); }); };
    timer = setTimeout(load, 1500, 3); // prices go first
    let again;
    const dates = (tries) => askApi('earnings', '', c.signal).then((j) => put(j), () => { if (tries && !c.signal.aborted) again = setTimeout(dates, 65000, tries - 1); });
    again = setTimeout(dates, 2500, 3);
    return () => { c.abort(); clearTimeout(timer); clearTimeout(again); };
  }, []);
  return <Ctx.Provider value={d}>{children}</Ctx.Provider>;
}

export function Stamp({ q }) {
  const { stamp } = session(q), live = stamp.startsWith('Live');
  return <p className={'clock' + (live ? ' open' : '')}>{live && <i />}{stamp}</p>;
}

// The biggest moves among the stocks with a written note.
export function Movers({ q }) {
  const rows = NOTES.map((s) => ({ s, v: q[s.t], ch: q[s.t].price / q[s.t].prev - 1 })).filter((r) => r.v.live || DEMO).sort((a, b) => b.ch - a.ch);
  const up = rows.filter((r) => r.ch > 0).slice(0, 4), down = rows.filter((r) => r.ch < 0).slice(-4).reverse();
  if (!rows.length) return null;
  const list = (title, l) => l.length > 0 && <div><h3>{title}</h3><ul>{l.map(({ s, v }) => <li key={s.t}><a href={link(s.t)}><b>{s.t}</b><Spark t={s.t} v={v} w={72} h={26} /><Price v={v} /><Change v={v} /></a></li>)}</ul></div>;
  return <div className="secs movers">{list('Biggest gains we follow', up)}{list('Biggest drops we follow', down)}</div>;
}

const ago = (ms) => { const m = Math.max(1, Math.round((Date.now() - ms) / 6e4)); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : new Date(ms).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };

export function TodayNews() {
  const { brief, news } = useToday();
  if (!brief && !news?.length) return null;
  return (
    <section className="band"><div className="two daily">
      {brief && <div><p className="meta">Market brief, written by AI {ago(brief.time)}</p><h2 className="big">{brief.headline}</h2><p className="thesis">{brief.summary}</p>
        {brief.watch.length > 0 && <><h3>Worth watching</h3><ul>{brief.watch.map((x) => <li key={x}>{x}</li>)}</ul></>}
        <p className="small">Based on live prices and the headlines on this page. It can be wrong and is not investment advice.</p></div>}
      {news?.length > 0 && <div><h2>Latest news</h2><ul className="newslist one">{news.slice(0, 6).map((n) => <li key={n.url}><a href={n.url} target="_blank" rel="noreferrer">{n.headline}</a><small>{[n.source, ago(n.time)].filter(Boolean).join(', ')}</small></li>)}</ul></div>}
    </div></section>
  );
}

export const fullDay = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' });
export function Earnings() {
  const { earnings } = useToday(), [all, setAll] = useState(false);
  if (!earnings?.length) return null;
  return (
    <section className="band panel"><div className="split"><h2 className="big">Earnings coming up</h2><p className="small">Expected dates, which companies can change</p></div>
      <ul className="dir">{earnings.slice(0, all ? 40 : 8).map((e) => <li key={e.ticker + e.date}><a href={link(e.ticker)}><b>{e.ticker}</b><span>{fullDay(e.date)}<small>{[e.name, byTicker[e.ticker]?.weight > 0 ? 'in the model portfolio' : e.name && 'on the watchlist', e.when].filter(Boolean).join(', ')}</small></span><em>{e.eps != null && `Analysts expect ${e.eps < 0 ? '−' : ''}$${Math.abs(e.eps).toFixed(2)} a share`}</em></a></li>)}</ul>
      {earnings.length > 8 && !all && <button className="btn alt" onClick={() => setAll(true)}>Show all {earnings.length}</button>}
    </section>
  );
}
