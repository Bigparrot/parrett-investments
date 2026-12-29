// News feeds tag a story with every company it mentions. This keeps the ones that name the company in the headline.
const GENERIC = new Set(['Energy', 'Platforms', 'Therapeutics', 'Holdings', 'Holding', 'Group', 'Financial', 'Corporation', 'Company', 'Incorporated', 'International', 'Technologies', 'Technology', 'Systems', 'Class', 'Common', 'Stock', 'Trust', 'Limited', 'Pharmaceuticals', 'Semiconductor', 'Micro']);
export function relevant(headline, ticker, name = '') {
  const words = name.replace(/^The /, '').split(/[\s,.()&]+/).filter((w) => w.length > 2).slice(0, 2).filter((w, i) => !i || (w.length > 4 && !GENERIC.has(w)));
  return [ticker, ...words, ...words.map((w) => w.toUpperCase())].some((w) => new RegExp(`(^|[^A-Za-z])${w.replace(/[^A-Za-z0-9]/g, '\\$&')}($|[^A-Za-z-])`).test(headline));
}
