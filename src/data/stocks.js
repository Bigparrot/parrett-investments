// Every research note lives here. Edit the words, then change status to 'Published'.
// weight is the percent of the model portfolio at inception; all weights add up to 100.
// Notes with weight 0 are on the watchlist: written up, but not in the portfolio.
export const GROUPS = {
  tech: { name: 'Technology and communication', color: '#7fb4e6', view: 'AI demand is still strong. The open question is how long customers can keep raising their budgets.' },
  consumer: { name: 'Consumer and financials', color: '#e6a08f', view: 'Large, profitable companies that touch everyday spending, borrowing and saving.' },
  energy: { name: 'Energy and utilities', color: '#d9b66a', view: 'Data centers need power around the clock, which supports uranium, nuclear and new generation.' },
  industry: { name: 'Industrials, materials and real estate', color: '#74c2b8', view: 'The machines, gases and warehouses behind building and moving things.' },
  health: { name: 'Healthcare', color: '#c3a0e0', view: 'Obesity drugs are growing for reasons that have little to do with the economy. Drug pricing is the main risk.' },
};
const sec = (name, group) => ({ name, group, color: GROUPS[group].color });
export const SECTORS = {
  technology: sec('Technology', 'tech'), communication: sec('Communication services', 'tech'),
  discretionary: sec('Consumer discretionary', 'consumer'), staples: sec('Consumer staples', 'consumer'), financials: sec('Financials', 'consumer'),
  energy: sec('Energy', 'energy'), utilities: sec('Utilities', 'energy'),
  industrials: sec('Industrials', 'industry'), materials: sec('Materials', 'industry'), realestate: sec('Real estate', 'industry'),
  healthcare: sec('Healthcare', 'health'),
};

const S = (t, name, sector, weight, o) => ({ t, name, sector, weight, tier: weight ? 'Core' : 'Watchlist', status: 'Draft', date: 'Dec 29, 2026', ...o });

export const NOTES = [
  S('NVDA', 'NVIDIA', 'technology', 12, {
    line: 'The supplier most AI data centers are built around.',
    thesis: 'NVIDIA sells the chips, networking and software as one system, so customers buy a working AI data center rather than a part. That makes it hard to replace even when a rival chip is cheaper.',
    latest: 'Fiscal Q3 2027 revenue was $115.8 billion, up 103% from a year earlier. Data center was $107.6 billion of that. The company guided to about $130 billion for the next quarter.',
    bull: ['Guidance still points to growth quarter over quarter at very large scale.', 'Guidance assumes no data center compute sales to China, so any reopening would be extra.', 'Software and networking keep customers inside the same system.'],
    bear: ['Founder Jensen Huang resigned as CEO in November. The CFO is running the company until a permanent CEO is named.', 'About 93% of sales come from one segment, so a pause in AI budgets hits everything.', 'Gross margin is guided down to 71% to 72%, from 74.8%.', 'Its largest customers are designing their own chips.'],
    watch: 'Capital spending plans from Microsoft, Meta and the other large cloud companies.',
    src: 'https://www.jonpeddie.com/news/nvidia-third-quarter-revenue-doubles-to-115-8-billion/' }),
  S('MSFT', 'Microsoft', 'technology', 0, {
    line: 'AI demand sold through software that businesses already use.',
    thesis: 'Microsoft can sell AI to customers it already has, through Azure and Office. It does not need to win a new audience to earn a return on its spending.',
    latest: 'Fiscal Q1 2027 revenue was $92.3 billion, up 19%. Azure grew 48%, faster than the 42% of the quarter before. Contracted future revenue reached $677 billion, up 73%.',
    bull: ['Azure growth is speeding up at a very large size.', 'Contracted revenue gives a clear view of future demand.', 'Subscriptions make the rest of the business steady.'],
    bear: ['Quarterly capital spending was $45.2 billion and is expected to pass $50 billion.', 'Heavy spending lowers free cash flow before the revenue arrives.', 'Delayed data center capacity can hold back growth.'],
    watch: 'Whether Azure delivers the 49% to 50% growth guided for next quarter.',
    src: 'https://www.zacks.com/stock/news/3018768/microsoft-q1-earnings-beat-estimates-as-cloud-accelerates' }),
  S('META', 'Meta Platforms', 'communication', 8, {
    line: 'An advertising business paying for a very large AI bet.',
    thesis: 'Better AI makes Meta’s ads more effective right away, so part of the spending pays for itself inside the current business. New AI products would come on top of that.',
    latest: 'Q3 2026 revenue was $64.6 billion, up 26%. Operating margin fell to 20% from 40%, mostly because of a $9.9 billion legal charge.',
    bull: ['Revenue is growing 26% from an already large base.', 'Reality Labs losses are expected to shrink to about $15 billion in 2027.', 'It owns the audience and does not depend on cloud customers.'],
    bear: ['2026 capital spending is guided to $135 to $145 billion.', 'Legal and regulatory costs are now large enough to change a quarter.', 'Almost all revenue is still advertising.'],
    watch: 'The 2027 spending guide compared with the pace of ad revenue.',
    src: 'https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/default.aspx' }),
  S('AMD', 'Advanced Micro Devices', 'technology', 0, {
    line: 'The credible second supplier of AI chips.',
    thesis: 'Large AI buyers want an alternative to NVIDIA for price and supply reasons. AMD does not have to win the market. A modest share would change the size of the company.',
    latest: 'Q3 2026 revenue was $13.4 billion, up 45%. Data center revenue was $8.5 billion, up 97%. The company guided to about $17 billion for Q4.',
    bull: ['MI450 systems are running at several of the largest AI buyers.', 'Server processors are growing alongside AI chips.', 'Q4 guidance implies about 66% growth from a year earlier.'],
    bear: ['Growth depends on ramping up complex new systems on time.', 'NVIDIA’s software is still the default for developers.', 'The share price has moved sharply in both directions this quarter.'],
    watch: 'Shipments of full Helios rack systems.',
    src: 'https://www.jonpeddie.com/news/amd-reports-third-quarter-revenue-of-13-4-billion-up-45-y-y/' }),
  S('TSM', 'Taiwan Semiconductor', 'technology', 0, {
    line: 'It makes the chips whichever designer wins.',
    thesis: 'NVIDIA, AMD and the cloud companies’ own chips are mostly made by TSMC. Owning it is a bet on demand for advanced chips without having to pick the best designer.',
    latest: 'Q3 2026 revenue was $46.7 billion, up 41% in US dollars. Gross margin was 66.4%. Chips at 7 nanometers and smaller were 79% of wafer revenue.',
    bull: ['Q4 guidance of $52.3 to $54.3 billion points to continued growth.', 'High margins show real pricing power.', '2 nanometer production has already reached 8% of wafer revenue.'],
    bear: ['Most production is in Taiwan, a risk that cannot be diversified away.', 'New factories abroad cost more to run.', 'A slowdown in AI orders would reach TSMC quickly.'],
    watch: 'Gross margin as overseas factories grow.',
    src: 'https://www.sec.gov/Archives/edgar/data/0001046179/000104617926000726/a3q26e_withguidancexfinal.htm' }),
  S('VRT', 'Vertiv', 'industrials', 0, {
    line: 'Power and cooling equipment for AI data centers.',
    thesis: 'Denser AI hardware needs more power and more cooling per rack. Vertiv sells both, and its sales follow data center construction rather than any one chip company.',
    latest: 'Q3 2026 net sales were $4.3 billion, up 61%. Organic orders more than doubled. Adjusted operating margin was 25.2%.',
    bull: ['Orders are growing faster than sales.', 'Margins are rising as volume grows.', 'Full-year guidance was raised across every main measure.'],
    bear: ['It depends on the same AI budgets as the chip stocks.', 'Larger industrial companies are chasing the same demand.', 'Fast expansion raises the chance of delivery problems.'],
    watch: 'Whether order growth stays ahead of sales growth.',
    src: 'https://www.sec.gov/Archives/edgar/data/0001674101/000162828026067707/q32026exhibit991vrt10282026.htm' }),
  S('CCJ', 'Cameco', 'energy', 8, {
    line: 'Uranium supply plus a stake in reactor builder Westinghouse.',
    thesis: 'Reactors need fuel for decades, and new mines take years to open. Cameco has producing mines and a share of Westinghouse, so it earns from both fuel and new reactors.',
    latest: 'Q3 2026 revenue was $619 million, up 1%. Gross profit fell 28% and Westinghouse contributed less than a year earlier. Results are in Canadian dollars.',
    bull: ['Utilities sign long contracts, which steadies revenue.', 'Demand for nuclear power is supported by data centers.', 'New reactor orders would lift Westinghouse.'],
    bear: ['The latest results were weaker than the nuclear story suggests.', 'Unit costs rose while sales volume fell.', 'Reactor projects have a long record of delays.'],
    watch: 'Uranium deliveries against the 29.5 to 30.5 million pound guide.',
    src: 'https://quartr.com/events/cameco-corporation-cco-q3-2026_3eGFpUXv' }),
  S('CEG', 'Constellation Energy', 'utilities', 0, {
    line: 'A leading US nuclear operator, selling to data centers.',
    thesis: 'Constellation already owns what data centers want, which is large amounts of steady, carbon-free power. Running plants are worth more when new ones take so long to build.',
    latest: 'Q3 2026 adjusted earnings were $5.06 a share, up from $3.04. Full-year guidance was narrowed to $12.50 to $12.80. New long-term deals were announced with Google and Amazon.',
    bull: ['Twenty-year contracts lock in demand from strong buyers.', 'Its nuclear plants ran at 97.2% of capacity in the quarter.', 'Upgrades to existing plants add output without new sites.'],
    bear: ['Regulators could limit how data centers connect to the grid.', 'Much of the good news may already be in the price.', 'An unplanned outage at a large plant is expensive.'],
    watch: 'Rules in the PJM power market, where its largest deals sit.',
    src: 'https://www.constellationenergy.com/news/2026/11/constellation-reports-third-quarter-2026-results.html' }),
  S('CVX', 'Chevron', 'energy', 0, {
    line: 'Cash flow and a dividend that can balance growth stocks.',
    thesis: 'Chevron offers stability. It pays a steady dividend, carries little debt and does not depend on AI spending.',
    latest: 'Q3 2026 earnings were $9.9 billion, up from $3.5 billion a year earlier. Free cash flow was $12.0 billion against $4.0 billion of capital spending.',
    bull: ['Net debt is only 0.4 times operating cash flow.', 'The share count is falling.', 'It tends to move differently from technology stocks.'],
    bear: ['Earnings follow the oil price, which it does not control.', 'Production slipped to 3.98 million barrels a day from 4.09 million.', 'Long-term demand for oil is uncertain.'],
    watch: 'Free cash flow compared with the dividend and buybacks.',
    src: 'https://boereport.com/2026/10/30/chevron-reports-third-quarter-2026-results/' }),
  S('LLY', 'Eli Lilly', 'healthcare', 9, {
    line: 'The leader in obesity and diabetes drugs.',
    thesis: 'Lilly has the strongest set of weight-loss and diabetes drugs, plus a pill and a next-generation drug behind them. The market is still early because most eligible patients are untreated.',
    latest: 'Q3 2026 revenue was $24.4 billion, up 39%. Volume rose 53% while prices fell 15%. 2026 revenue guidance was raised to $91 to $92 billion.',
    bull: ['Volume growth is far larger than the price cuts.', 'Mounjaro sales outside the US grew 93%.', 'Its pill, Foundayo, is on the market, and retatrutide is in late-stage trials.'],
    bear: ['Prices are falling, and governments want them lower.', 'Mounjaro and Zepbound are roughly two-thirds of revenue.', 'More competitors are developing obesity drugs.'],
    watch: 'Foundayo sales, which were $184 million in Q3.',
    src: 'https://www.sec.gov/Archives/edgar/data/0000059478/000005947826000104/q326lillysalesandearningsp.htm' }),
  S('ISRG', 'Intuitive Surgical', 'healthcare', 0, {
    line: 'Each surgical robot placed brings years of repeat sales.',
    thesis: 'Hospitals buy a da Vinci robot once, then pay for instruments and service with every operation. Surgeons train on it for years, which makes switching hard.',
    latest: 'Q3 2026 revenue was $3.05 billion, up 22%. da Vinci procedures grew about 14%. The installed base passed 12,000 systems.',
    bull: ['Revenue repeats with every procedure.', 'It placed 546 systems in the quarter, up from 427.', 'Its lung system, Ion, grew procedures 31%.'],
    bear: ['Procedure growth in the US is slowing.', 'A $450 million antitrust settlement awaits court approval.', 'Large device makers now sell rival robots.'],
    watch: 'Procedure growth against the 14% to 15% guide for 2026.',
    src: 'https://www.sec.gov/Archives/edgar/data/0001035267/000103526726000067/q326ex-991earningsrelease.htm' }),
  S('ABBV', 'AbbVie', 'healthcare', 0, {
    line: 'It replaced its biggest drug and kept growing.',
    thesis: 'AbbVie lost exclusivity on Humira and rebuilt growth with Skyrizi and Rinvoq. It offers a rising dividend with less risk than a single-drug company.',
    latest: 'Q3 2026 revenue was $17.4 billion, up 10%. Skyrizi grew 23% to $5.8 billion and Rinvoq grew 24% to $2.7 billion.',
    bull: ['Humira is now a small part of sales, so its decline matters less.', 'The quarterly dividend is rising 5.2% to $1.82.', 'Full-year earnings guidance was raised.'],
    bear: ['Skyrizi alone is about a third of revenue.', 'Price negotiation could reduce US profits.', 'Buying in new drugs regularly costs earnings.'],
    watch: 'How long Skyrizi and Rinvoq keep growing above 20%.',
    src: 'https://www.morningstar.com/news/pr-newswire/20261030cg85147/abbvie-reports-third-quarter-2026-financial-results' }),
  S('AMGN', 'Amgen', 'healthcare', 0, {
    line: 'Steady cash flow with an obesity drug in late trials.',
    thesis: 'Amgen’s established drugs pay for the dividend and research. MariTide, its obesity drug, is a possible large gain that the rest of the business does not depend on.',
    latest: 'Q3 2026 revenue was $10.4 billion, up 8%. Repatha grew 37% to $1.1 billion. Prolia fell 45% as cheaper copies launched.',
    bull: ['Several newer drugs are growing more than 30%.', 'MariTide has started a trial directly against semaglutide.', 'Free cash flow was $3.7 billion in the quarter.'],
    bear: ['Prolia and Xgeva are losing sales quickly.', 'MariTide would arrive after two strong competitors.', 'The FDA has asked for Tavneos to be withdrawn, which Amgen contests.'],
    watch: 'MariTide Phase 3 results.',
    src: 'https://investors.amgen.com/news-releases/news-release-details/amgen-reports-third-quarter-2026-financial-results' }),
  S('IONQ', 'IonQ', 'technology', 4, {
    tier: 'Speculative', line: 'Quantum computing with real revenue and large losses.',
    thesis: 'If quantum computers become useful for business, an early company with cash and customers could be worth many times more. If that takes too long, shareholders pay for the wait.',
    latest: 'Q3 2026 revenue was $173.8 million, up 336%, with nearly half from its SkyWater chip foundry business. The operating loss was $433 million. Full-year guidance was raised to $505 to $515 million.',
    bull: ['Contracted future revenue reached $1.2 billion.', 'It has about $3.7 billion of cash and investments after an October share sale.', 'Its core platform revenue more than doubled.'],
    bear: ['The operating loss is more than twice its revenue.', 'Quarterly net income came from a non-cash accounting gain.', 'New share sales dilute existing holders.'],
    watch: 'Platform revenue without acquisitions.',
    src: 'https://quantumcomputingreport.com/ionq-announces-record-q3-2026-revenues-of-173-8m-and-raises-fy-2026-guidance-to-over-505m-as-backlog-reaches-1-2b/' }),
  S('OKLO', 'Oklo', 'energy', 3, {
    tier: 'Speculative', line: 'Small nuclear reactors that are not running yet.',
    thesis: 'Oklo wants to build small reactors and sell the power directly to data centers. Demand is clear. What is unproven is whether it can license and build them on time.',
    latest: 'The first Aurora plant is now expected in 2028 or 2029, later than the earlier 2028 target. Cash and securities were $3.1 billion at the end of Q3 2026.',
    bull: ['It has cash for several years of work.', 'A new federal rule may shorten commercial licensing.', 'Large data center companies want this kind of power.'],
    bear: ['The first plant has already slipped.', 'Its Virginia grid application was withdrawn by the operator.', 'The Meta agreement in Ohio does not commit anyone to build.'],
    watch: 'Federal safety approval for the first Aurora plant.',
    src: 'https://finviz.com/news/418461/oklo-narrows-its-loss-against-expectations-but-an-aurora-slip-and-pjm-setback-overshadow-construction-progress' }),
  S('DFTX', 'Definium Therapeutics', 'healthcare', 4, {
    tier: 'Speculative', line: 'Formerly MindMed (MNMD). One drug, near the finish line.',
    thesis: 'Definium is developing DT120, an LSD-based treatment for anxiety and depression. The trials have worked so far. The remaining steps are approval, insurance coverage and clinics able to give it.',
    latest: 'All three Phase 3 trials reported in 2026 met their main goals. The company plans to file for FDA approval in the first half of 2027 and had $1.05 billion of cash at the end of Q3.',
    bull: ['It has positive late-stage results in two conditions.', 'The FDA granted breakthrough status in both.', 'Its cash is expected to last into 2030.'],
    bear: ['The company depends on a single drug.', 'The FDA could still say no or ask for more data.', 'Supervised dosing could slow use even after approval.'],
    watch: 'The FDA filing, planned for the first half of 2027.',
    src: 'https://quartr.com/events/definium-therapeutics-inc-dftx-q3-2026_ojsypbob' }),
  S('AMZN', 'Amazon', 'discretionary', 10, {
    line: 'A cloud business, an ad business and a store in one company.',
    thesis: 'Amazon’s cloud and advertising units earn far more on each dollar of sales than its stores do. As they grow, the whole company becomes more profitable, even if shopping grows slowly.',
    latest: 'Q3 2026 net sales were $201.9 billion, up 12%. AWS grew 39% to $46.0 billion. Operating margin was 13.9%, which the company calls its highest ever.',
    bull: ['AWS produced $17.8 billion of the $28.1 billion operating income.', 'Management projects AWS growth above 40% in 2027 and 2028.', 'Q4 guidance points to operating income of $28.5 to $33.5 billion.'],
    bear: ['Capital spending is about $220 billion in 2026.', 'Free cash flow over the past year was negative $42.4 billion.', 'A pause in AI demand would leave it with expensive data centers.'],
    watch: 'When free cash flow turns positive again.',
    src: 'https://aboutamazon.com/news/company-news/amazon-earnings-q3-2026-report' }),
  S('JPM', 'JPMorgan Chase', 'financials', 9, {
    line: 'The largest US bank, earning high returns.',
    thesis: 'JPMorgan’s size lets it spend more on technology than rivals and still earn more on its capital. It lends, trades, advises and manages money, so weakness in one area is often covered by another.',
    latest: 'Q3 2026 net income was $15.3 billion, up 6%. Managed revenue rose 8% to $50.9 billion. Return on tangible equity was 20%.',
    bull: ['Net interest income rose 13% to $27.1 billion.', 'Money set aside for credit losses fell 19% from a year earlier.', 'Higher rates can lift what it earns on loans.'],
    bear: ['Expenses grew 12%, faster than revenue.', 'Higher rates also raise the risk that borrowers fall behind.', 'The share price is about 10% below its mid-November level.'],
    watch: '2027 spending, which the bank puts near $114 billion.',
    src: 'https://quartr.com/events/jpmorgan-chase-co-jpm-q3-2026_3sEN2nAS' }),
  S('CAT', 'Caterpillar', 'industrials', 7, {
    line: 'Heavy machines, plus generators for data centers.',
    thesis: 'Caterpillar sells the equipment behind construction, mining and backup power. Data centers have become a strong new customer for its engines and generators, on top of its traditional business.',
    latest: 'Q3 2026 sales and revenues were $20.7 billion, up 17%. Operating margin rose to 20.4% from 17.3%. The company described its backlog as a record.',
    bull: ['Most of the growth came from selling more, not from higher prices.', 'Margins rose along with sales.', 'Parts and service bring in money for years after each sale.'],
    bear: ['The shares have lost more than 40% since their June high as investors question AI spending.', 'Construction and mining are cyclical, and orders can fall quickly.', 'Part of the growth now depends on data center spending.', 'Tariffs can raise its costs.'],
    watch: 'Orders and backlog in the power business.',
    src: 'https://www.caterpillar.com/en/news/corporate-press-releases/h/3q26-results-caterpillar-inc.html' }),
  S('NEE', 'NextEra Energy', 'utilities', 7, {
    line: 'A Florida utility with a large clean energy builder.',
    thesis: 'NextEra pairs a steady regulated utility with a business that builds solar, wind and battery projects. Rising power demand helps both sides.',
    latest: 'Q3 2026 adjusted earnings were $1.24 a share, up 9.7%. The company is aiming for the high end of its $3.92 to $4.02 guide for 2026.',
    bull: ['It targets earnings growth of at least 8% a year through 2032.', 'Its backlog of projects reached 36.7 gigawatts.', 'A combination with Dominion would add scale if approved.'],
    bear: ['The Dominion deal still needs approvals and is not due to close until late 2027.', 'It borrows heavily to build, so higher rates raise its costs.', 'Changes in energy policy could slow new projects.'],
    watch: 'Regulators’ decisions on the Dominion deal.',
    src: 'https://quartr.com/events/nextera-energy-inc-nee-q3-2026_3gZXav4T' }),
  S('PLD', 'Prologis', 'realestate', 7, {
    line: 'Warehouses close to where people live.',
    thesis: 'Prologis owns warehouses that are hard to replace because land near big cities is scarce. Many older leases are below today’s rents, so income rises as they renew.',
    latest: 'Q3 2026 core funds from operations were $1.60 a share, up from $1.49. Occupancy ended the quarter at 95.6%. Rents on new leases were 38% higher on average than on the old ones.',
    bull: ['Lease renewals keep lifting income.', 'It narrowed its full-year guidance to $6.25 to $6.29 a share, raising the midpoint.', 'Some of its land and power access can be used for data centers.'],
    bear: ['Higher rates weigh on property values and borrowing costs.', 'A trade or consumer slowdown would reduce warehouse demand.', 'The boost from old leases shrinks as they are renewed.'],
    watch: 'Occupancy and the size of rent increases.',
    src: 'https://www.morningstar.com/news/pr-newswire/20261015sf72669/prologis-reports-third-quarter-2026-results' }),
  S('LIN', 'Linde', 'materials', 6, {
    line: 'Industrial gases that factories and hospitals cannot do without.',
    thesis: 'Linde supplies gases such as oxygen, nitrogen and hydrogen, often on long contracts with plants built next to the customer. That makes its earnings steady even when the economy is not.',
    latest: 'Q3 2026 sales were $9.4 billion, up 9%. Adjusted earnings were $4.59 a share, up 9%. Adjusted operating margin was 29.4%.',
    bull: ['It raises prices steadily, adding 3% in the quarter.', 'An $11 billion project backlog supports future growth.', 'Chip factories need large amounts of very pure gas.'],
    bear: ['Volume grew only 2%, so growth leans on price.', 'Reported earnings fell 11% after items the adjusted figure leaves out.', 'Weak factory activity would slow it further.'],
    watch: 'Volume growth without help from price.',
    src: 'https://www.sec.gov/Archives/edgar/data/0001707925/000165495426009199/lin_ex991.htm' }),
  S('PG', 'Procter & Gamble', 'staples', 6, {
    line: 'Everyday brands that steady the portfolio.',
    thesis: 'People keep buying detergent, diapers and razors in a recession. P&G is here to hold up when the faster-growing holdings fall, not to lead when they rise.',
    latest: 'Fiscal Q1 2027 net sales were $23.3 billion, up 4%, with organic growth also 4%. Core earnings were $2.00 a share, up 1%.',
    bull: ['Growth came mostly from volume and product mix, not price.', 'It plans over $10 billion of dividends and about $5 billion of buybacks this fiscal year.', 'Demand barely depends on the economy.'],
    bear: ['Gross margin fell 1.6 points as costs rose.', 'Commodity costs are expected to take about $1.4 billion this fiscal year.', 'Core earnings are guided to grow 3% at most.'],
    watch: 'Whether gross margin recovers.',
    src: 'https://us.pg.com/newsroom/news-releases/PG-Announces-Fiscal-Year-2027-First-Quarter-Results/' }),
];

NOTES.sort((a, b) => b.weight - a.weight);
export const STOCKS = NOTES.filter((s) => s.weight > 0);
export const WATCHLIST = NOTES.filter((s) => !s.weight);
export const byTicker = Object.fromEntries(NOTES.map((s) => [s.t, s]));

export const POSTS = [
  { id: 'fed', date: 'Dec 29, 2026', title: 'The Fed raised rates in December. What that means for this portfolio', status: 'Draft',
    body: ['On December 9 the Federal Reserve raised its target rate by a quarter point, to a range of 4% to 4.25%. The vote was 12 to 0. Its statement said inflation remains elevated.',
      'Higher rates reduce the value today of profits that are many years away. That matters most for IonQ, Oklo and Definium, which is one reason the three together are held to 11% of the portfolio.',
      'It matters less for companies with large profits now, such as Amazon and Procter & Gamble. Banks such as JPMorgan can even earn more on their loans. The S&P 500 was up 8.4% for the year at the December 28 close.'],
    src: [['Federal Reserve statement', 'https://federalreserve.gov/newsevents/pressreleases/monetary20261209a.htm'], ['Index closes', 'https://finance.yahoo.com/markets/world-indices/articles/major-us-stock-indexes-fared-214251417.html']] },
  { id: 'capex', date: 'Dec 29, 2026', title: 'AI spending reaches further into this portfolio than it looks', status: 'Draft',
    body: ['Amazon expects about $220 billion of capital spending in 2026, and Meta expects $135 to $145 billion. Much of that pays for data centers, and part of it becomes revenue for NVIDIA.',
      'The link does not stop at chips. Caterpillar sells generators to data centers, and the case for Cameco and Oklo leans on the power they need. Together with NVIDIA, those holdings are 30% of the portfolio.',
      'The thing to watch is whether the buyers keep raising their budgets, because the suppliers will feel any change within a quarter or two.'],
    src: [['Amazon results', 'https://aboutamazon.com/news/company-news/amazon-earnings-q3-2026-report'], ['Meta results', 'https://investor.atmeta.com/investor-news/press-release-details/2026/Meta-Reports-Third-Quarter-2026-Results/default.aspx']] },
  { id: 'glp1', date: 'Dec 29, 2026', title: 'Obesity drugs are getting cheaper, and Lilly is still growing', status: 'Draft',
    body: ['Lilly’s prices fell 15% in the third quarter, and its revenue still rose 39% because volume grew 53%. Lower prices are bringing in more patients than they cost in revenue.',
      'That can continue while most eligible patients are untreated. It becomes a problem when volume growth slows and prices keep falling.',
      'Amgen, on the watchlist, is another way to own this theme. MariTide is in Phase 3 and now has a trial directly against semaglutide, but its results are still to come.'],
    src: [['Lilly results', 'https://www.sec.gov/Archives/edgar/data/0000059478/000005947826000104/q326lillysalesandearningsp.htm'], ['Amgen results', 'https://investors.amgen.com/news-releases/news-release-details/amgen-reports-third-quarter-2026-financial-results']] },
];

export const HEADLINES = [
  ['NVDA', 'NVIDIA guides to about $130 billion for its fiscal fourth quarter'],
  ['AMZN', 'Amazon’s cloud unit grows 39% in the third quarter'],
  ['CAT', 'Caterpillar reports sales up 17% and a record backlog'],
  ['JPM', 'JPMorgan’s quarterly profit rises 6% to $15.3 billion'],
  ['DFTX', 'Definium plans to file DT120 for FDA approval in the first half of 2027'],
  ['LLY', 'Lilly raises 2026 revenue guidance to $91 to $92 billion'],
  ['OKLO', 'Oklo now expects its first Aurora plant in 2028 or 2029'],
  ['NEE', 'NextEra’s project backlog reaches 36.7 gigawatts'],
  ['IONQ', 'IonQ contracted future revenue reaches $1.2 billion'],
];

export const PORTFOLIO = { start: 100000, inception: 'Dec 28, 2026' };

// Fill these in before launch. Empty values are left off the live site.
export const PROFILE = { name: 'Bryce Parrett', linkedin: '', email: '', school: '' };
