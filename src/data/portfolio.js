// The model portfolio: index funds at the core, bonds, cash and gold for balance, and small stock positions around them.
// Costs and yields are from stockanalysis.com, read Dec 29, 2026.
import { STOCKS } from './stocks.js';

export const SLEEVES = {
  index: { name: 'Index funds', color: '#7fb4e6', why: 'Most of the money owns thousands of companies at almost no cost. This part does the heavy lifting.' },
  steady: { name: 'Bonds, cash and gold', color: '#d9b66a', why: 'These usually move less than stocks, or differently. They cushion a fall and give me something to sell when stocks are cheap.' },
  stocks: { name: 'Individual stocks', color: '#74c2b8', why: 'Companies with a written note on this site. No single one is more than 4%, so one mistake cannot sink the portfolio.' },
  bold: { name: 'High-risk stocks', color: '#e6a08f', why: 'Small bets that could multiply or go to zero. All three together are held to 3%.' },
};
const F = (t, name, sleeve, weight, cost, income, role) => ({ t, name, sleeve, weight, cost, income, role });
export const FUNDS = [
  F('VTI', 'Vanguard Total US Stock Market', 'index', 35, 0.03, 1.14, 'About 3,500 US companies of every size'),
  F('VXUS', 'Vanguard Total International Stock', 'index', 15, 0.05, 2.76, 'About 8,900 companies outside the US'),
  F('SCHD', 'Schwab US Dividend Equity', 'index', 5, 0.06, 3.02, 'About 100 US companies with steady dividends'),
  F('BND', 'Vanguard Total Bond Market', 'steady', 8, 0.03, 4.23, 'US government and company bonds'),
  F('SGOV', 'iShares 0-3 Month Treasury Bond', 'steady', 4, 0.09, 3.65, 'Very short US Treasury bills, held as cash'),
  F('IAU', 'iShares Gold Trust', 'steady', 3, 0.25, 0, 'Gold, which often moves on its own'),
];
export const HOLDINGS = [...FUNDS, ...STOCKS.map((s) => ({ t: s.t, name: s.name, role: s.line, weight: s.weight, sleeve: s.tier === 'Speculative' ? 'bold' : 'stocks', stock: true }))];
export const holding = Object.fromEntries(HOLDINGS.map((h) => [h.t, h]));

// Each entry takes effect at that day's close. To change the mix later, add a new entry with its own weights and
// reason, and leave the old ones alone so the track record stays honest.
export const START_VALUE = 100000;
export const CHANGES = [
  { date: '2026-12-29', title: 'Started with this mix', why: 'Moved to a core of index funds, with bonds, cash and gold for balance and individual stocks held to 30%. It replaces an all-stock version that was on the site for one day.', weights: Object.fromEntries(HOLDINGS.map((h) => [h.t, h.weight])) },
];
// A fair yardstick for this mix: 85% world stocks and 15% US bonds.
export const BLEND = { VT: 85, BND: 15 };

// VTI's largest holdings by weight on Oct 31, 2026, to show how much of a company the portfolio owns in total.
export const INSIDE_VTI = { AAPL: 6.91, NVDA: 6.44, MSFT: 5.33, GOOGL: 4.05, AMZN: 3.21, AVGO: 2.13, META: 1.86, LLY: 1.65, TSLA: 1.55, MU: 1.37, JPM: 1.23, PG: 0.52 };
export const LARGE_NAMES = { AAPL: 'Apple', MSFT: 'Microsoft', GOOGL: 'Alphabet', AVGO: 'Broadcom', TSLA: 'Tesla', MU: 'Micron' };
