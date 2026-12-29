// Funds that stand in for the whole market and its 11 sectors.
export const INDEXES = [['SPY', 'S&P 500'], ['QQQ', 'Nasdaq 100'], ['DIA', 'Dow Jones'], ['IWM', 'Small companies']];
export const MARKET_SECTORS = [['XLK', 'Technology'], ['XLC', 'Communication services'], ['XLY', 'Consumer discretionary'], ['XLP', 'Consumer staples'], ['XLF', 'Financials'], ['XLV', 'Healthcare'], ['XLI', 'Industrials'], ['XLE', 'Energy'], ['XLB', 'Materials'], ['XLU', 'Utilities'], ['XLRE', 'Real estate']];
export const PICKS = ['NVDA', 'AMZN', 'JPM', 'LLY', 'META', 'CCJ', 'CAT', 'NEE', 'PLD', 'LIN', 'PG', 'IONQ', 'DFTX', 'OKLO'];
export const WATCH = ['MSFT', 'AMD', 'TSM', 'VRT', 'CEG', 'CVX', 'ISRG', 'ABBV', 'AMGN'];
export const MARKET = [...INDEXES, ...MARKET_SECTORS].map((x) => x[0]);
export const SYMBOLS = [...MARKET, ...PICKS, ...WATCH];
