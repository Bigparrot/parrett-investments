// The math behind the valuation tool. Percent inputs are whole numbers: 10 means 10%.
export const YEARS = 5;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

// Sales per share from ratios to the price, so the currency and share class always match the price shown.
export function base(f) {
  const profitable = f.pe > 0 && f.netMarginPercent > 0;
  const sales = profitable ? f.price / f.pe / (f.netMarginPercent / 100) : f.salesMultiple > 0 ? f.price / f.salesMultiple : null;
  return sales > 0 ? { sales, profitable } : null;
}
// Growth over 100% or a margin over 65% is usually a merger, a one-time gain or a reporting quirk.
export const odd = (f) => ({ growth: f.revenueGrowthPercent > 100, margin: f.netMarginPercent > 65 });
export function defaults(f) {
  const o = odd(f);
  return {
    growth: o.growth ? 5 : Math.round(clamp(f.revenueGrowthPercent ?? 5, 0, 25)),
    margin: base(f)?.profitable && !o.margin ? clamp(Math.round(f.netMarginPercent * 2) / 2, 1, 60) : 10,
    multiple: Math.round(clamp(f.pe > 0 ? f.pe : 20, 10, 25)), ret: 10, shares: 0, marginNow: f.netMarginPercent ?? 0,
  };
}
export function project(sales, a) {
  return Array.from({ length: YEARS + 1 }, (_, year) => {
    const s = sales * ((1 + a.growth / 100) / (1 + a.shares / 100)) ** year;
    const margin = a.marginNow + ((a.margin - a.marginNow) * year) / YEARS, profit = (s * margin) / 100;
    return { year, sales: s, margin, profit, price: profit * a.multiple };
  });
}
export const value = (sales, a) => project(sales, a).at(-1).price / (1 + a.ret / 100) ** YEARS;
// The yearly sales growth, as a fraction, at which value() equals the price.
export const neededGrowth = (sales, a, price) => ((price * (1 + a.ret / 100) ** YEARS) / (sales * (a.margin / 100) * a.multiple)) ** (1 / YEARS) * (1 + a.shares / 100) - 1;
