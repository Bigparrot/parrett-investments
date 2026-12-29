import { useEffect, useState } from 'react';
import { STOCKS, HEADLINES, PROFILE } from './data/stocks.js';
import { useMarket, useClock, MODE_TEXT } from './market.js';
import { Price, Change } from './parts.jsx';
import { Home, Research, Portfolio, Macro, About } from './pages.jsx';
import { Markets } from './markets.jsx';
import { Analyst } from './analyst.jsx';
import { INDEXES, MARKET_SECTORS } from './data/symbols.js';
import { link } from './directory.js';

const PAGES = [['home', 'Home', Home], ['markets', 'Markets', Markets], ['research', 'Research', Research], ['portfolio', 'Portfolio', Portfolio], ['analyst', 'AI Analyst', Analyst], ['macro', 'Macro', Macro], ['about', 'About', About]];
const parse = () => { const [page, ...rest] = location.hash.slice(1).split('-'); return PAGES.some((p) => p[0] === page) ? { page, sub: rest.join('-') } : { page: 'home', sub: '' }; };

function Clock() {
  const { open, time } = useClock();
  return <span className={'clock ' + (open ? 'open' : '')}><i />{open ? 'Market open' : 'Market closed'} <span className="num">{time} ET</span></span>;
}

const TAPE = [...INDEXES, ...MARKET_SECTORS, ...STOCKS.map((s) => [s.t, s.t])];
function Tape({ q }) {
  const run = (hide) => <div className="run" aria-hidden={hide || undefined}>{TAPE.map(([t, l]) => <a key={t} href={link(t)} tabIndex={hide ? -1 : undefined}><b>{l}</b> <Price v={q[t]} /> <Change v={q[t]} /></a>)}</div>;
  return <div className="tape" aria-label="Market and portfolio prices">{run(false)}{run(true)}</div>;
}

function News() {
  const run = (hide) => <div className="run" aria-hidden={hide || undefined}>{HEADLINES.map(([t, h]) => <a key={t} href={`#research-${t.toLowerCase()}`} tabIndex={hide ? -1 : undefined}><b>{t}</b> {h}</a>)}</div>;
  return <div className="tape news" aria-label="Recent company headlines">{run(false)}{run(true)}</div>;
}

export default function App() {
  const [route, setRoute] = useState(parse);
  const { q, mode } = useMarket();
  useEffect(() => {
    const f = () => { const r = parse(); setRoute(r); if (!r.sub) scrollTo(0, 0); };
    addEventListener('hashchange', f); return () => removeEventListener('hashchange', f);
  }, []);
  const Page = PAGES.find((p) => p[0] === route.page)[2];
  return (
    <>
      <Tape q={q} />
      <header>
        <a className="brand" href="#home">Parrett Investments</a>
        <nav aria-label="Main">{PAGES.slice(1).map(([id, l]) => <a key={id} href={'#' + id} aria-current={route.page === id ? 'page' : undefined}>{l}</a>)}</nav>
        <Clock />
      </header>
      {route.page === 'home' && <News />}
      <main key={route.page}><Page q={q} mode={mode} sub={route.sub} /></main>
      <footer>
        <div><b>Parrett Investments</b><p>Independent research by {PROFILE.name}. For education only. Nothing here is investment advice or an offer to buy or sell. The model portfolio is hypothetical and holds no real money.</p></div>
        <p>{MODE_TEXT[mode]}.</p>
      </footer>
    </>
  );
}
