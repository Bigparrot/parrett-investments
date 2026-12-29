// Works out the model portfolio's units, cost and value from its list of changes and the saved closing prices.
import { ALL, ISO, LABELS, label, series } from './data/closes.js';
import { BLEND, CHANGES, HOLDINGS, START_VALUE, holding } from './data/portfolio.js';

export const START = CHANGES[0].date, START_LABEL = label(START, true);
const at = (t, i) => ALL[t][i];
const buy = (weights, value, i) => Object.fromEntries(Object.entries(weights).map(([t, w]) => [t, (value * w) / 100 / at(t, i)]));
const worth = (units, price) => Object.entries(units).reduce((n, [t, u]) => n + u * price(t), 0);

const first = ISO.indexOf(START);
const built = (() => {
  if (first < 0) return null; // the first closing prices are not saved yet
  let units = {}, cost = {}; const curve = [], blend = buy(BLEND, START_VALUE, first), spy = START_VALUE / at('SPY', first);
  for (let i = first; i < ISO.length; i++) {
    const value = i === first ? START_VALUE : worth(units, (t) => at(t, i)), change = CHANGES.find((c) => c.date === ISO[i]);
    if (change) {
      const next = buy(change.weights, value, i);
      cost = Object.fromEntries(Object.entries(next).map(([t, u]) => { const had = units[t] || 0; return [t, u > had ? (cost[t] || 0) + (u - had) * at(t, i) : ((cost[t] || 0) * u) / had]; }));
      units = next;
    }
    curve.push({ day: LABELS[i], value, spy: spy * at('SPY', i), blend: worth(blend, (t) => at(t, i)) });
  }
  return { units, cost, curve, blend, spy };
})();

export function portfolio(q) {
  const live = q.SPY.day, day = HOLDINGS.reduce((n, h) => n + (h.weight * (q[h.t].price / q[h.t].prev - 1)), 0);
  if (!built) return { pending: true, total: START_VALUE, day, ret: 0, spy: 0, blend: 0, curve: [], rows: HOLDINGS.map((h) => ({ h, v: q[h.t], value: START_VALUE * h.weight / 100, now: h.weight, ret: 0, entry: null })) };
  const price = (t) => q[t].price, total = worth(built.units, price), before = worth(built.units, (t) => q[t].prev);
  const spy = built.spy * price('SPY'), blend = worth(built.blend, price), last = ISO.at(-1), curve = live > last ? [...built.curve, { day: 'Now', value: total, spy, blend }] : built.curve;
  const pc = (v) => (v / START_VALUE - 1) * 100;
  return {
    pending: false, total, day: live > START ? (total / before - 1) * 100 : day, mixOnly: !(live > START), ret: pc(total), spy: pc(spy), blend: pc(blend), curve,
    rows: HOLDINGS.map((h) => { const u = built.units[h.t] || 0, value = u * price(h.t); return { h, v: q[h.t], value, now: (value / total) * 100, ret: (value / built.cost[h.t] - 1) * 100, entry: built.cost[h.t] / u }; }),
  };
}

// Rebalance when a fund is 5 points from its target, or a smaller position has moved by a quarter of its target.
export const offTarget = (r) => Math.abs(r.now - r.h.weight) > (r.h.weight >= 20 ? 5 : r.h.weight * 0.25);

// How today's mix behaved over the saved days, next to the S&P 500. It describes the mix, not past results.
export function risk(q, n = 63) {
  const paths = HOLDINGS.map((h) => [h.weight / 100, series(h.t, q[h.t], n).y]), spy = series('SPY', q.SPY, n).y, len = Math.min(spy.length, ...paths.map((p) => p[1].length));
  const daily = (y, i) => y[i] / y[i - 1] - 1, mine = [], index = [];
  for (let i = 1; i < len; i++) { mine.push(paths.reduce((s, [w, y]) => s + w * daily(y, i), 0)); index.push(daily(spy, i)); }
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, ma = mean(mine), mb = mean(index);
  const dev = (a, m) => Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1));
  const worst = (a) => { let v = 1, top = 1, low = 0; for (const x of a) { v *= 1 + x; top = Math.max(top, v); low = Math.min(low, v / top - 1); } return low * 100; };
  const beta = mine.reduce((s, x, i) => s + (x - ma) * (index[i] - mb), 0) / index.reduce((s, x) => s + (x - mb) ** 2, 0);
  return { days: mine.length, beta, swing: dev(mine, ma) * 100, swingSpy: dev(index, mb) * 100, worst: worst(mine), worstSpy: worst(index) };
}
export const position = (q, t) => holding[t] && portfolio(q).rows.find((r) => r.h.t === t);
