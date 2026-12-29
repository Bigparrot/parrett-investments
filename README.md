# Parrett Investments

React + Vite site with three Vercel API routes (`quotes`, `stock`, `analyze`). API keys stay on the server.

- `npm install`, then `npm run demo` to see it with simulated price movement and no keys.
- `npm run build` makes the live site. Without keys it shows the saved December 28, 2026 closes.
- `npm run build:demo` makes one standalone HTML file in `dist-demo/`.

## Go live
Vercel is connected to this repository and deploys `main` to https://parrett-investments.vercel.app.
1. In Vercel, open the project, then Settings, then Environment Variables. Add `FINNHUB_API_KEY` and `GROQ_API_KEY`. Never put keys in the code.
2. Merge into `main`, or redeploy if the code is already there.
3. Check `/api/quotes`, `/api/stock?ticker=AAPL` and one AI Analyst brief.
4. Check that your Finnhub plan allows showing prices on a public site.

`ParrettInvestments.html` is the original June 2026 version, kept for reference. It is not part of the build.

## Edit
- Notes, weights, commentary and headlines: `src/data/stocks.js`. Change `status` from `Draft` to `Published` once you have rewritten a note.
- LinkedIn, email and school: `PROFILE` at the bottom of the same file.
- Changing a weight after launch changes the track record. Weights must add up to 100.
- Ticker list: `public/tickers.json`, one security per line (ticker, name, sector, industry, exchange, size, type), largest first, from US exchange listing files read in December 2026. Refresh it now and then for new listings.

## AI Analyst
- Live site: Groq writes the brief from Finnhub price, key figures and headlines. Any ticker Finnhub prices will work, even one missing from the list.
- Claude preview page (`build:demo`): asks Claude with web search, using the viewer's own Claude account.
