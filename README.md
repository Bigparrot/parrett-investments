# Parrett Investments

React + Vite site with Vercel API routes in `api/` (`quotes`, `stock`, `news`, `today`, `earnings`, `analyze`, `health`). API keys stay on the server.

- `npm install`, then `npm run demo` to see it with simulated price movement and no keys.
- `npm run build` makes the live site. Without keys it shows the last saved closing prices.
- `npm run build:demo` makes one standalone HTML file in `dist-demo/`.

## Go live
Vercel is connected to this repository and deploys `main` to https://parrett-investments.vercel.app.
1. In Vercel, open the project, then Settings, then Environment Variables. Add `FINNHUB_API_KEY` and `GROQ_API_KEY`. Never put keys in the code.
2. Merge into `main`, or redeploy if the code is already there.
3. Check `/api/quotes`, `/api/stock?ticker=AAPL` and one AI Analyst brief.
4. Check that your Finnhub plan allows showing prices on a public site.

`ParrettInvestments.html` is the original June 2026 version, kept for reference. It is not part of the build.

## Edit
- Notes, weights and commentary: `src/data/stocks.js`. Change `status` from `Draft` to `Published` once you have rewritten a note.
- LinkedIn, email and school: `PROFILE` at the bottom of the same file.
- Model portfolio: funds, targets, reasons and the list of changes are in `src/data/portfolio.js`. The math is in `src/ledger.js`. To rebalance, add a dated entry to `CHANGES` with its full weights and update the targets to match. Never edit an old entry, because that rewrites the track record. Weights must add up to 100.
- Ticker list: `public/tickers.json`, one security per line (ticker, name, sector, industry, exchange, size, type), largest first, from US exchange listing files read in December 2026. Refresh it now and then for new listings.

## What updates by itself
Prices, news and briefs are kept in Vercel's runtime cache (`api/_store.js`), which every visitor shares and which outlives a redeploy.
- Headlines: `/api/news`, from Finnhub, refreshed about every 30 minutes.
- Market brief and general news: `/api/today`, refreshed about every 30 minutes. Earnings dates: `/api/earnings`, every 6 hours. Groq writes the brief from live prices and the headlines shown beside it.
- The portfolio chart against its benchmarks appears by itself after five trading days.
- Closing prices: `.github/workflows/save-closes.yml` runs after each US trading day, adds the day to `src/data/closes.json` and redeploys the site. It reads the public site, so GitHub needs no API key. Runs are listed under Actions on GitHub, where "Save closing prices" can also be started by hand after 4:05 PM New York time. A day that is missed is left out of the charts.
- Earnings previews: `/api/preview`, rewritten every 6 hours when someone opens one.

## Valuation tool
The math is in `src/model.js`: sales per share grow for five years, a margin turns them into profit, a price to earnings ratio turns that into a price, and the return you want brings it back to today.

## AI Analyst
- Live site: Groq writes the brief from Finnhub price, key figures and headlines. Any ticker Finnhub prices will work, even one missing from the list.
- Claude preview page (`build:demo`): asks Claude with web search, using the viewer's own Claude account.
