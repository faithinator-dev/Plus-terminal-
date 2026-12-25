import { Asset, MarketIndex, MarketRegion, NewsArticle, OhlcBar, PortfolioState } from '../types/terminal';

export const FX_RATE = 1550; // 1 USD = 1,550 NGN

export function generateHistory(basePrice: number, points = 60, vol = 0.015): OhlcBar[] {
  const arr: OhlcBar[] = [];
  let cur = basePrice * (1 - (Math.random() - 0.45) * 0.08);
  for (let i = 0; i < points; i++) {
    const open = cur;
    const drift = (Math.random() - 0.485) * vol * cur;
    const close = Math.max(0.01, open + drift);
    const high = Math.max(open, close) * (1 + Math.random() * vol * 0.6);
    const low = Math.min(open, close) * (1 - Math.random() * vol * 0.6);
    const volume = Math.round(100000 + Math.random() * 950000);
    arr.push({ o: open, h: high, l: low, c: close, v: volume });
    cur = close;
  }
  return arr;
}

type SeedTuple = [string, string, MarketRegion, string, number, number];

const SEED_ASSETS: SeedTuple[] = [
  // US Technology & Mega Caps (35)
  ['AAPL', 'Apple Inc.', 'US', 'Technology', 234.5, 3580],
  ['NVDA', 'NVIDIA Corp.', 'US', 'Technology', 142.85, 3490],
  ['MSFT', 'Microsoft Corp.', 'US', 'Technology', 438.2, 3260],
  ['AMZN', 'Amazon.com Inc.', 'US', 'Consumer', 214.6, 2240],
  ['META', 'Meta Platforms', 'US', 'Technology', 608.4, 1540],
  ['GOOGL', 'Alphabet Inc.', 'US', 'Technology', 192.3, 2360],
  ['TSLA', 'Tesla Inc.', 'US', 'Consumer', 346.9, 1110],
  ['AVGO', 'Broadcom Inc.', 'US', 'Technology', 181.4, 845],
  ['ORCL', 'Oracle Corp.', 'US', 'Technology', 176.25, 485],
  ['AMD', 'Advanced Micro Devices', 'US', 'Technology', 138.7, 225],
  ['CRM', 'Salesforce Inc.', 'US', 'Technology', 334.1, 322],
  ['ADBE', 'Adobe Inc.', 'US', 'Technology', 498.5, 220],
  ['NFLX', 'Netflix Inc.', 'US', 'Technology', 882.4, 378],
  ['INTC', 'Intel Corp.', 'US', 'Technology', 24.85, 106],
  ['QCOM', 'Qualcomm Inc.', 'US', 'Technology', 168.9, 188],
  ['CSCO', 'Cisco Systems', 'US', 'Technology', 58.4, 232],
  ['TXN', 'Texas Instruments', 'US', 'Technology', 196.3, 179],
  ['IBM', 'IBM Corp.', 'US', 'Technology', 222.15, 204],
  ['NOW', 'ServiceNow Inc.', 'US', 'Technology', 995.2, 205],
  ['SNOW', 'Snowflake Inc.', 'US', 'Technology', 164.8, 55],
  ['PLTR', 'Palantir Tech', 'US', 'Technology', 68.4, 154],
  ['UBER', 'Uber Technologies', 'US', 'Technology', 71.25, 149],
  ['SHOP', 'Shopify Inc.', 'US', 'Technology', 108.9, 140],
  ['SQ', 'Block Inc.', 'US', 'Technology', 89.3, 55],
  ['PANW', 'Palo Alto Networks', 'US', 'Technology', 382.1, 124],
  ['CRWD', 'CrowdStrike Holdings', 'US', 'Technology', 344.5, 84],
  ['MU', 'Micron Technology', 'US', 'Technology', 104.2, 115],
  ['AMAT', 'Applied Materials', 'US', 'Technology', 182.6, 151],
  ['LRCX', 'Lam Research', 'US', 'Technology', 78.4, 101],
  ['KLAC', 'KLA Corp.', 'US', 'Technology', 689.2, 92],
  ['ARM', 'Arm Holdings', 'US', 'Technology', 146.5, 153],
  ['SMCI', 'Super Micro Computer', 'US', 'Technology', 38.9, 23],
  ['DELL', 'Dell Technologies', 'US', 'Technology', 128.4, 90],
  ['MRVL', 'Marvell Technology', 'US', 'Technology', 112.6, 97],
  ['ASML', 'ASML Holding', 'US', 'Technology', 712.8, 284],

  // US Banking & Finance (18)
  ['JPM', 'JPMorgan Chase', 'US', 'Banking', 244.8, 692],
  ['BAC', 'Bank of America', 'US', 'Banking', 46.15, 356],
  ['WFC', 'Wells Fargo & Co.', 'US', 'Banking', 71.9, 241],
  ['GS', 'Goldman Sachs', 'US', 'Banking', 584.3, 185],
  ['MS', 'Morgan Stanley', 'US', 'Banking', 129.4, 208],
  ['C', 'Citigroup Inc.', 'US', 'Banking', 69.8, 132],
  ['BLK', 'BlackRock Inc.', 'US', 'Banking', 1025.4, 152],
  ['SCHW', 'Charles Schwab', 'US', 'Banking', 79.4, 145],
  ['V', 'Visa Inc.', 'US', 'Banking', 312.6, 618],
  ['MA', 'Mastercard Inc.', 'US', 'Banking', 528.4, 486],
  ['AXP', 'American Express', 'US', 'Banking', 296.1, 209],
  ['PYPL', 'PayPal Holdings', 'US', 'Banking', 86.7, 88],
  ['COF', 'Capital One Fin.', 'US', 'Banking', 182.3, 69],
  ['USB', 'U.S. Bancorp', 'US', 'Banking', 50.4, 78],
  ['PNC', 'PNC Financial', 'US', 'Banking', 198.5, 79],
  ['TFC', 'Truist Financial', 'US', 'Banking', 45.2, 60],
  ['BRK.B', 'Berkshire Hathaway', 'US', 'Banking', 468.9, 1010],
  ['COIN', 'Coinbase Global', 'US', 'Banking', 292.4, 73],

  // US Oil & Gas, Consumer, Healthcare, Telecom (30)
  ['XOM', 'Exxon Mobil', 'US', 'Oil & Gas', 118.4, 524],
  ['CVX', 'Chevron Corp.', 'US', 'Oil & Gas', 156.8, 284],
  ['COP', 'ConocoPhillips', 'US', 'Oil & Gas', 108.2, 126],
  ['SLB', 'SLB (Schlumberger)', 'US', 'Oil & Gas', 44.1, 63],
  ['OXY', 'Occidental Petro.', 'US', 'Oil & Gas', 51.8, 48],
  ['EOG', 'EOG Resources', 'US', 'Oil & Gas', 129.4, 74],
  ['MPC', 'Marathon Petroleum', 'US', 'Oil & Gas', 152.3, 50],
  ['PSX', 'Phillips 66', 'US', 'Oil & Gas', 128.9, 54],
  ['WMT', 'Walmart Inc.', 'US', 'Consumer', 92.4, 742],
  ['COST', 'Costco Wholesale', 'US', 'Consumer', 948.6, 420],
  ['HD', 'Home Depot', 'US', 'Consumer', 412.3, 408],
  ['MCD', "McDonald's Corp.", 'US', 'Consumer', 294.5, 211],
  ['NKE', 'Nike Inc.', 'US', 'Consumer', 78.2, 117],
  ['SBUX', 'Starbucks Corp.', 'US', 'Consumer', 98.4, 111],
  ['KO', 'Coca-Cola Co.', 'US', 'Consumer', 64.1, 276],
  ['PEP', 'PepsiCo Inc.', 'US', 'Consumer', 161.8, 222],
  ['PG', 'Procter & Gamble', 'US', 'Consumer', 172.4, 406],
  ['DIS', 'Walt Disney Co.', 'US', 'Consumer', 114.2, 207],
  ['TGT', 'Target Corp.', 'US', 'Consumer', 132.8, 61],
  ['LOW', "Lowe's Companies", 'US', 'Consumer', 264.5, 151],
  ['LLY', 'Eli Lilly & Co.', 'US', 'Healthcare', 812.4, 770],
  ['UNH', 'UnitedHealth Group', 'US', 'Healthcare', 584.2, 538],
  ['JNJ', 'Johnson & Johnson', 'US', 'Healthcare', 154.6, 372],
  ['PFE', 'Pfizer Inc.', 'US', 'Healthcare', 26.4, 149],
  ['MRK', 'Merck & Co.', 'US', 'Healthcare', 102.3, 259],
  ['ABBV', 'AbbVie Inc.', 'US', 'Healthcare', 184.5, 326],
  ['TMO', 'Thermo Fisher', 'US', 'Healthcare', 538.9, 206],
  ['T', 'AT&T Inc.', 'US', 'Telecom', 22.85, 163],
  ['VZ', 'Verizon Comm.', 'US', 'Telecom', 42.6, 179],
  ['TMUS', 'T-Mobile US', 'US', 'Telecom', 234.1, 271],

  // Nigerian Exchange (NGX) Stocks (22) - Prices in NGN
  ['DANGCEM', 'Dangote Cement Plc', 'Nigeria', 'Consumer', 478.8, 815],
  ['MTNN', 'MTN Nigeria Comm.', 'Nigeria', 'Telecom', 214.5, 450],
  ['GTCO', 'Guaranty Trust HoldCo', 'Nigeria', 'Banking', 56.4, 166],
  ['ZENITHBANK', 'Zenith Bank Plc', 'Nigeria', 'Banking', 46.8, 147],
  ['AIRTELAFRI', 'Airtel Africa Plc', 'Nigeria', 'Telecom', 2156.9, 810],
  ['BUACEMENT', 'BUA Cement Plc', 'Nigeria', 'Consumer', 98.2, 332],
  ['SEPLAT', 'Seplat Energy Plc', 'Nigeria', 'Oil & Gas', 5700.0, 335],
  ['ACCESSCORP', 'Access Holdings Plc', 'Nigeria', 'Banking', 24.95, 89],
  ['UBA', 'United Bank for Africa', 'Nigeria', 'Banking', 34.6, 118],
  ['FBNH', 'FBN Holdings Plc', 'Nigeria', 'Banking', 28.4, 102],
  ['FIDELITYBK', 'Fidelity Bank Plc', 'Nigeria', 'Banking', 16.85, 54],
  ['FCMB', 'FCMB Group Plc', 'Nigeria', 'Banking', 9.6, 38],
  ['STANBIC', 'Stanbic IBTC Holdings', 'Nigeria', 'Banking', 59.5, 77],
  ['GEREGU', 'Geregu Power Plc', 'Nigeria', 'Oil & Gas', 1150.0, 287],
  ['ARADEL', 'Aradel Holdings Plc', 'Nigeria', 'Oil & Gas', 598.0, 259],
  ['OANDO', 'Oando Plc', 'Nigeria', 'Oil & Gas', 68.5, 85],
  ['TOTAL', 'TotalEnergies Mktg NG', 'Nigeria', 'Oil & Gas', 673.9, 23],
  ['NESTLE', 'Nestle Nigeria Plc', 'Nigeria', 'Consumer', 885.0, 70],
  ['NB', 'Nigerian Breweries', 'Nigeria', 'Consumer', 31.4, 32],
  ['GUINNESS', 'Guinness Nigeria Plc', 'Nigeria', 'Consumer', 67.5, 15],
  ['TRANSCORP', 'Transnational Corp', 'Nigeria', 'Consumer', 44.2, 45],
  ['BUAFOODS', 'BUA Foods Plc', 'Nigeria', 'Consumer', 394.9, 710],

  // Cryptocurrencies & Commodities (22)
  ['BTC', 'Bitcoin', 'Crypto', 'Crypto', 96420.0, 1905],
  ['ETH', 'Ethereum', 'Crypto', 'Crypto', 3480.5, 419],
  ['SOL', 'Solana', 'Crypto', 'Crypto', 218.4, 104],
  ['BNB', 'BNB Chain', 'Crypto', 'Crypto', 694.2, 101],
  ['XRP', 'Ripple XRP', 'Crypto', 'Crypto', 2.34, 134],
  ['ADA', 'Cardano', 'Crypto', 'Crypto', 1.04, 37],
  ['AVAX', 'Avalanche', 'Crypto', 'Crypto', 42.8, 17],
  ['LINK', 'Chainlink', 'Crypto', 'Crypto', 24.65, 15],
  ['DOT', 'Polkadot', 'Crypto', 'Crypto', 8.42, 12],
  ['DOGE', 'Dogecoin', 'Crypto', 'Crypto', 0.384, 56],
  ['SUI', 'Sui Network', 'Crypto', 'Crypto', 4.18, 12],
  ['TON', 'Toncoin', 'Crypto', 'Crypto', 5.92, 15],
  ['GOLD', 'Gold Spot (XAU/USD)', 'Crypto', 'Commodities', 2658.4, 1850],
  ['SILVER', 'Silver Spot (XAG)', 'Crypto', 'Commodities', 30.45, 172],
  ['OIL', 'Crude Oil WTI', 'Crypto', 'Commodities', 70.85, 620],
  ['BRENT', 'Brent Crude Oil', 'Crypto', 'Commodities', 74.2, 680],
  ['NATGAS', 'Natural Gas', 'Crypto', 'Commodities', 3.42, 140],
  ['COPPER', 'High Grade Copper', 'Crypto', 'Commodities', 4.18, 210],
  ['PLAT', 'Platinum Spot', 'Crypto', 'Commodities', 946.5, 88],
  ['COCOA', 'Cocoa Futures', 'Crypto', 'Commodities', 10420.0, 45],
  ['WHEAT', 'Wheat Futures', 'Crypto', 'Commodities', 548.2, 62],
  ['COFFEE', 'Coffee Arabica', 'Crypto', 'Commodities', 324.8, 54],
];

export function createInitialIndices(): MarketIndex[] {
  return [
    { id: 'SPX', name: 'S&P 500', tag: 'US INDEX', price: 5984.25, change: 0.78, history: generateHistory(5984, 24, 0.007), linkSym: 'AAPL', isCurrency: false },
    { id: 'NDX', name: 'NASDAQ 100', tag: 'TECH', price: 21148.6, change: 1.24, history: generateHistory(21148, 24, 0.01), linkSym: 'NVDA', isCurrency: false },
    { id: 'NGX', name: 'NGX All-Share', tag: 'LAGOS', price: 101428.5, change: 0.94, history: generateHistory(101428, 24, 0.006), linkSym: 'DANGCEM', isCurrency: false },
    { id: 'BTC', name: 'Bitcoin', tag: 'CRYPTO', price: 96420.0, change: 2.15, history: generateHistory(96420, 24, 0.016), linkSym: 'BTC', isCurrency: true },
    { id: 'GOLD', name: 'Gold Spot', tag: 'XAU/USD', price: 2658.4, change: 0.42, history: generateHistory(2658, 24, 0.005), linkSym: 'GOLD', isCurrency: true },
    { id: 'OIL', name: 'Crude Oil WTI', tag: 'ENERGY', price: 70.85, change: -0.64, history: generateHistory(70.85, 24, 0.012), linkSym: 'OIL', isCurrency: true },
  ];
}

export function createInitialAssets(): Asset[] {
  return SEED_ASSETS.map(([symbol, name, market, sector, price, marketCapB]) => {
    const history = generateHistory(price, 70, market === 'Crypto' ? 0.022 : 0.013);
    const latest = history[history.length - 1];
    const prev = history[history.length - 2];
    const chgPct = ((latest.c - prev.c) / prev.c) * 100;
    return {
      symbol,
      name,
      market,
      sector,
      currency: market === 'Nigeria' ? 'NGN' : 'USD',
      price: latest.c,
      openPrice: prev.c,
      change: chgPct,
      volume: Math.round((1.5 + Math.random() * 48) * 1e6),
      marketCap: marketCapB * 1e9,
      pe: +(11 + Math.random() * 38).toFixed(1),
      eps: +(latest.c / (12 + Math.random() * 25)).toFixed(2),
      divYield: +(market === 'Crypto' ? 0 : Math.random() * 5.2).toFixed(2),
      beta: +(0.65 + Math.random() * 1.15).toFixed(2),
      high52: +(latest.c * (1.12 + Math.random() * 0.25)).toFixed(2),
      low52: +(latest.c * (0.62 + Math.random() * 0.22)).toFixed(2),
      history,
      flash: '',
    };
  });
}

export const TICKER_SYMBOLS = [
  'AAPL', 'NVDA', 'TSLA', 'MSFT', 'AMZN', 'META', 'GOOGL',
  'DANGCEM', 'MTNN', 'GTCO', 'ZENITHBANK', 'AIRTELAFRI',
  'BTC', 'ETH', 'GOLD', 'OIL',
];

export const HEAT_PICKS = [
  { sym: 'NVDA', col: 4, row: 2 },
  { sym: 'AAPL', col: 3, row: 2 },
  { sym: 'MSFT', col: 3, row: 2 },
  { sym: 'AMZN', col: 2, row: 2 },
  { sym: 'JPM', col: 3, row: 1 },
  { sym: 'DANGCEM', col: 2, row: 1 },
  { sym: 'MTNN', col: 2, row: 1 },
  { sym: 'XOM', col: 3, row: 1 },
  { sym: 'GTCO', col: 2, row: 1 },
  { sym: 'META', col: 2, row: 1 },
  { sym: 'SEPLAT', col: 2, row: 1 },
  { sym: 'KO', col: 2, row: 1 },
  { sym: 'AIRTELAFRI', col: 2, row: 1 },
  { sym: 'WMT', col: 2, row: 1 },
  { sym: 'ZENITHBANK', col: 2, row: 1 },
];

export const DEFAULT_WATCHLIST = ['NVDA', 'AAPL', 'DANGCEM', 'MTNN', 'GTCO', 'BTC', 'GOLD'];

export const DEFAULT_ALERTS = [
  { id: 1, symbol: 'NVDA', condition: 'ABOVE' as const, target: 150 },
  { id: 2, symbol: 'BTC', condition: 'ABOVE' as const, target: 98000 },
];

export const DEFAULT_PORTFOLIO: PortfolioState = {
  cashUSD: 3225.81,
  holdings: [
    { symbol: 'NVDA', qty: 18, avgCostUSD: 128.4 },
    { symbol: 'AAPL', qty: 9, avgCostUSD: 218.0 },
    { symbol: 'DANGCEM', qty: 3200, avgCostUSD: 445.0 / FX_RATE },
    { symbol: 'MTNN', qty: 4500, avgCostUSD: 198.0 / FX_RATE },
    { symbol: 'BTC', qty: 0.015, avgCostUSD: 89200.0 },
  ],
  initialEquityUSD: 10000.0,
  milestoneReached: false,
};

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Terminal Synced',
    body: '127 live feeds connected across NYSE, NASDAQ & NGX.',
    time: 'Just now',
    type: 'info' as const,
  },
  {
    id: 'n-2',
    title: 'Momentum Breakout',
    body: 'NVDA institutional orderflow surged +18% above 20D avg.',
    time: '4m ago',
    type: 'bull' as const,
  },
  {
    id: 'n-3',
    title: 'NGX Liquidity Alert',
    body: 'DANGCEM & MTNN block cross detected on Lagos floor.',
    time: '12m ago',
    type: 'gold' as const,
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 1,
    cat: 'US Markets',
    time: '12m ago',
    sentiment: 'Bullish',
    ticker: 'NVDA',
    title: 'Hyperscaler AI Capex Accelerates Into 2027 as Blackwell Rack Shipments Scale',
    summary: 'Institutional channel checks indicate cloud infrastructure spend outpacing prior consensus by 18%.',
    body: 'Major US cloud providers have expanded multi-quarter GPU cluster commitments ahead of Q1 earnings, reinforcing structural demand across semiconductor supply chains. Desk flow telemetry indicates heavy call skew at the $150 strike alongside sustained sovereign wealth accumulation.\n\nAnalysts note gross margin resilience above 74% despite next-generation packaging ramp costs, keeping NVIDIA and Broadcom at the top of institutional momentum screens.',
  },
  {
    id: 2,
    cat: 'Nigeria NGX',
    time: '28m ago',
    sentiment: 'Bullish',
    ticker: 'DANGCEM',
    title: 'NGX Industrials & Tier-1 Banks Lead Lagos Rally Amid FX Liquidity Stabilization',
    summary: 'Foreign portfolio inflows return to Nigerian blue-chips as Dangote Cement, GTCO, and Seplat post heavy block trades.',
    body: 'Equities on the Nigerian Exchange extended weekly gains as domestic pension funds and offshore frontier desks stepped up accumulation across Dangote Cement, Zenith Bank, and GTCO. Improved interbank dollar liquidity and robust net interest margins have anchored Tier-1 banking valuations.\n\nMarket breadth closed positive with energy counter Seplat and telecom leader MTNN recording above-average institutional turnover.',
  },
  {
    id: 3,
    cat: 'Crypto',
    time: '44m ago',
    sentiment: 'Bullish',
    ticker: 'BTC',
    title: 'Spot Bitcoin ETF Inflows Cross $1.4B Weekly Pace as Sovereign Reserves Tighten Supply',
    summary: 'Exchange BTC balances hit multi-year lows while institutional custody demand absorbs miner issuance.',
    body: 'Digital asset desks report persistent spot absorption during US and European trading windows, driving Bitcoin near key psychological resistance. Derivatives funding rates remain healthy without excessive retail leverage, signaling spot-driven accumulation.\n\nEthereum and Solana have tracked higher on L1 fee revenue expansion and real-world asset tokenization settlements.',
  },
  {
    id: 4,
    cat: 'Macro',
    time: '1h ago',
    sentiment: 'Neutral',
    ticker: 'GOLD',
    title: 'Central Bank Gold Accumulation Offsets Real Yield Volatility Ahead of Policy Minutes',
    summary: 'Spot XAU holds near $2,650/oz as reserve managers diversify duration exposure.',
    body: 'Sovereign reserve diversification continues to provide a firm structural floor under bullion prices even as fixed-income traders recalibrate rate paths. Desk strategists maintain balanced allocations across quality equities, short-duration credit, and precious metals.',
  },
  {
    id: 5,
    cat: 'Nigeria NGX',
    time: '2h ago',
    sentiment: 'Bullish',
    ticker: 'MTNN',
    title: 'MTN Nigeria Data & Fintech ARPU Expansion Offsets Infrastructure Cost Pressures',
    summary: '4G/5G enterprise adoption and MoMo wallet transaction velocity lift core EBITDA outlook.',
    body: 'Telecom sector checks highlight accelerating broadband monetization across Lagos, Abuja, and Port Harcourt commercial corridors. Reduced FX translation headwinds and tower lease optimization are expected to bolster free cash flow conversion over the coming quarters.',
  },
  {
    id: 6,
    cat: 'Macro',
    time: '3h ago',
    sentiment: 'Bearish',
    ticker: 'OIL',
    title: 'Crude Oil WTI Consolidates Lower as Non-OPEC Supply Growth Meets Mixed Refinery Runs',
    summary: 'Energy traders monitor inventory builds at Cushing alongside seasonal demand shifts.',
    body: 'Front-month WTI futures edged lower in cautious trading as traders balanced geopolitical risk premia against resilient Americas production output. Integrated majors remain focused on disciplined capital returns and downstream margin capture.',
  },
];
