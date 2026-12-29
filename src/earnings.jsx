import { useEffect, useState } from 'react';
import { byTicker, PROFILE } from './data/stocks.js';
import { holding } from './data/portfolio.js';
import { DEMO, nyDay, pct, tone, usd } from './market.js';
import { useDirectory, fromHash, link, valueLink } from './directory.js';
import { askApi } from './analyst.jsx';
import { useToday, fullDay } from './today.jsx';
import { Lookup, Select } from './parts.jsx';

export const previewLink = (t) => '#earnings-' + t.toLowerCase().replaceAll('.', '-');
const until = (iso) => Math.round((Date.parse(iso) - Date.parse(nyDay(Date.now()))) / 864e5);
const soon = (iso) => { const n = until(iso); return n < 0 ? 'reported' : n === 0 ? 'today' : n === 1 ? 'tomorrow' : `in ${n} days`; };
const eps = (n) => (n < 0 ? '−' : '') + usd(Math.abs(n));
const big = (n) => (n >= 1e9 ? `$${(n / 1e9).toFixed(1)} billion` : `$${(n / 1e6).toFixed(0)} million`);

function List() {
  const { earnings } = useToday(), [who, setWho] = useState('all');
  if (DEMO) return <p className="empty">The earnings calendar loads on the live site.</p>;
  if (!earnings) return <p className="wait"><i />Loading the calendar</p>;
  const list = earnings.filter((e) => e.date >= nyDay(Date.now()) && (who === 'all' || (who === 'held' ? holding[e.ticker] : byTicker[e.ticker])));
  const weeks = Object.entries(Object.groupBy ? Object.groupBy(list, week) : list.reduce((o, e) => { (o[week(e)] ||= []).push(e); return o; }, {}));
  return (
    <>
      <div className="tools"><Select id="e-who" label="Show" value={who} onChange={setWho} options={[['all', 'All companies listed'], ['held', 'In the model portfolio'], ['notes', 'Portfolio and watchlist']]} /></div>
      {!list.length && <p className="empty">None of these report in the next five weeks.</p>}
      {weeks.map(([w, l]) => <div key={w} className="week"><h2>Week of {fullDay(w).replace(/^\w+, /, '')}</h2><ul className="dir">{l.map((e) => <li key={e.ticker + e.date}><a href={previewLink(e.ticker)}><b>{e.ticker}</b><span>{fullDay(e.date)}, {soon(e.date)}<small>{[e.name, holding[e.ticker] ? 'in the model portfolio' : byTicker[e.ticker] && 'on the watchlist', e.when].filter(Boolean).join(', ')}</small></span><em>{e.eps != null && `${eps(e.eps)} a share expected`}</em></a></li>)}</ul></div>)}
    </>
  );
}
const week = (e) => { const d = new Date(e.date + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

function usePreview(ticker) {
  const [s, set] = useState({ data: null, err: '' });
  useEffect(() => {
    set({ data: null, err: '' }); if (DEMO || !ticker) return;
    const c = new AbortController(); let timer;
    const load = (tries) => askApi('preview', ticker, c.signal).then((data) => set({ data, err: '' }), (e) => { if (c.signal.aborted) return; set({ data: null, err: e.message }); if (tries && !/^(No earnings|Enter)/.test(e.message)) timer = setTimeout(load, 25000, tries - 1); });
    load(3); return () => { c.abort(); clearTimeout(timer); };
  }, [ticker]);
  return s;
}

// Expected (ring) against reported (dot) profit per share for the last quarters.
function Past({ history }) {
  const all = history.flatMap((h) => [h.actual, h.estimate]).filter((x) => x != null), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo || Math.abs(hi) || 1) * 0.25, Y = (v) => 14 + ((hi + pad - v) / (hi - lo + 2 * pad)) * 150;
  const beat = history.filter((h) => h.estimate != null && h.actual > h.estimate).length, known = history.filter((h) => h.estimate != null).length;
  return (
    <div><h2>Against expectations</h2>{known > 0 && <p>Profit beat estimates in <b>{beat} of the last {known}</b> quarters.</p>}
      <svg className="past" viewBox="0 0 400 178" role="img" aria-label={history.map((h) => `Quarter ending ${h.period}: reported ${h.actual}, expected ${h.estimate ?? 'unknown'}`).join('. ')}>
        {history.map((h, i) => { const x = 50 + (i * 300) / Math.max(1, history.length - 1); return <g key={h.period}>{h.estimate != null && <><line x1={x} x2={x} y1={Y(h.estimate)} y2={Y(h.actual)} stroke="#496170" strokeWidth="2" /><circle cx={x} cy={Y(h.estimate)} r="7" fill="var(--bg)" stroke="var(--mute)" strokeWidth="2" /></>}<circle cx={x} cy={Y(h.actual)} r="7" fill={h.estimate == null || h.actual >= h.estimate ? 'var(--up)' : 'var(--down)'} /></g>; })}
      </svg>
      <p className="keys small"><span><i className="ring" />Expected</span><span><i style={{ background: 'var(--up)' }} />Beat</span><span><i style={{ background: 'var(--down)' }} />Missed</span></p>
      <div className="scroll"><table><thead><tr><th>Quarter ending</th><th>Expected</th><th>Reported</th><th>Difference</th></tr></thead><tbody>{[...history].reverse().map((h) => { const d = h.estimate ? ((h.actual - h.estimate) / Math.abs(h.estimate)) * 100 : null; return <tr key={h.period}><td>{new Date(h.period + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' })}</td><td className="num">{h.estimate == null ? '' : eps(h.estimate)}</td><td className="num">{eps(h.actual)}</td><td className={'num ' + (d == null ? '' : tone(d))}>{d == null ? '' : pct(d, 1)}</td></tr>; })}</tbody></table></div></div>
  );
}

function Preview({ ticker }) {
  const { data: d, err } = usePreview(ticker), { dir } = useDirectory(), note = byTicker[ticker], name = note?.name || dir?.map.get(ticker)?.name || ticker;
  const r = d?.ratings, n = r && r.buy + r.hold + r.sell;
  return (
    <>
      <p className="links"><a href="#earnings">All upcoming earnings</a><a href={link(ticker)}>Open the {ticker} page</a><a href={valueLink(ticker)}>Value {ticker}</a></p>
      <h1>{name} earnings preview</h1>
      {err && <p className="empty" role="alert">{err}</p>}
      {!d && !err && <p className="wait"><i />{DEMO ? 'Previews load on the live site' : 'Gathering estimates and writing the preview'}</p>}
      {d && <>
        <div className="figs">{d.date && <p><b>{fullDay(d.date)}</b> Expected {[soon(d.date), d.when].filter(Boolean).join(', ')}</p>}{d.eps != null && <p><b className="num">{eps(d.eps)}</b> Profit per share expected</p>}{d.revenue > 0 && <p><b className="num">{big(d.revenue)}</b> Sales expected</p>}</div>
        {!d.date && <p className="empty">No report date is listed yet. Here is how the last few quarters went.</p>}
        <div className="two even">
          <div>{d.ai && <><p className="thesis">{d.ai.summary}</p><h2>Questions this report should answer</h2><ul>{d.ai.questions.map((x) => <li key={x}>{x}</li>)}</ul>
            {d.ai.good && <p><b className="up">A good sign</b> {d.ai.good}</p>}{d.ai.bad && <p><b className="down">A warning sign</b> {d.ai.bad}</p>}<p className="small">Written by AI from estimates, past results and recent headlines. It can be wrong and is not investment advice.</p></>}
            {note && <div className="mine"><h2>What {PROFILE.name} is watching {note.status === 'Draft' && <span className="draft">Draft</span>}</h2><p>{note.watch}</p><p><a href={`#research-${ticker.toLowerCase()}`}>Read the full note</a></p></div>}</div>
          <div>{d.history.length > 0 && <Past history={d.history} />}
            {n > 0 && <div><h2>Analyst ratings</h2><div className="rate" role="img" aria-label={`${r.buy} buy, ${r.hold} hold, ${r.sell} sell`}>{[['buy', '#3f9f70'], ['hold', '#5d7685'], ['sell', '#c9635b']].map(([k, c]) => r[k] > 0 && <i key={k} style={{ flexGrow: r[k], background: c }} />)}</div><p className="keys"><span><i style={{ background: '#3f9f70' }} />{r.buy} buy</span><span><i style={{ background: '#5d7685' }} />{r.hold} hold</span><span><i style={{ background: '#c9635b' }} />{r.sell} sell</span></p></div>}</div>
        </div>
        <p className="small">Dates and estimates come from Finnhub and can change.</p></>}
    </>
  );
}

export function EarningsPage({ sub }) {
  const ticker = fromHash(sub), [find, setFind] = useState('');
  return (
    <section className="band">
      {ticker ? <Preview key={ticker} ticker={ticker} /> : <><h1>Earnings</h1><p className="intro">Who reports next, what analysts expect and what to look for. Open a company for its preview.</p><List /></>}
      <Lookup id="e-find" label="Preview another company" value={find} onChange={setFind} onPick={(t) => { setFind(''); location.hash = previewLink(t); }} button="Preview" />
    </section>
  );
}
