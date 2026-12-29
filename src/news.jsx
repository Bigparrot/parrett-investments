import { useEffect, useState } from 'react';
import { HEADLINES } from './data/stocks.js';
import { DEMO } from './market.js';
import { askApi } from './analyst.jsx';
import { relevant } from './relevant.js';

// Headlines from /api/news. With no ticker, the ones for the model portfolio.
export function useNews(ticker) {
  const [state, set] = useState({ items: null, failed: false });
  useEffect(() => {
    set({ items: null, failed: false });
    if (DEMO) { set({ items: ticker ? [] : HEADLINES.map(([t, h]) => ({ ticker: t, headline: h, url: '#research-' + t.toLowerCase() })), failed: false }); return; }
    const c = new AbortController(); let timer;
    const load = (tries) => askApi('news', ticker, c.signal).then((j) => { set({ items: j.items, failed: false }); if (!j.items.length && !ticker) throw 0; })
      .catch(() => { if (c.signal.aborted) return; if (ticker) set({ items: null, failed: true }); if (tries) timer = setTimeout(load, 65000, tries - 1); });
    load(3);
    return () => { c.abort(); clearTimeout(timer); };
  }, [ticker]);
  return state;
}

const when = (ms) => new Date(ms).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric' });
export function NewsList({ ticker, name }) {
  const { items, failed } = useNews(ticker);
  const [all, setAll] = useState(false);
  if (DEMO) return <p className="small">Headlines load on the live site.</p>;
  if (failed) return <p className="empty" role="status">Headlines are unavailable right now. This will try again in a minute.</p>;
  if (!items) return <p className="wait"><i />Loading headlines</p>;
  const named = items.filter((n) => relevant(n.headline, ticker, name)), list = named.length >= 3 ? named : items;
  if (!list.length) return <p className="empty">No headlines in the last 10 days.</p>;
  return (
    <>
      <ul className="newslist">{list.slice(0, all ? 24 : 6).map((n) => <li key={n.url}><a href={n.url} target="_blank" rel="noreferrer">{n.headline}</a><small>{[n.source, when(n.time)].filter(Boolean).join(', ')}</small></li>)}</ul>
      {list.length > 6 && !all && <button className="btn alt" onClick={() => setAll(true)}>Show more headlines</button>}
    </>
  );
}
