export type PageId =
  | 'dashboard'
  | 'markets'
  | 'screener'
  | 'portfolio'
  | 'watchlist'
  | 'news'
  | 'ai'
  | 'settings';

export type MarketRegion = 'US' | 'Nigeria' | 'Crypto';
export type Timeframe = '1D' | '1W' | '1M' | '1Y';
export type ChartType = 'candle' | 'line' | 'area';
export type CurrencyMode = 'USD' | 'NGN';
export type MoversTab = 'gainers' | 'losers' | 'active';
export type TradeSide = 'BUY' | 'SELL';

export interface OhlcBar {
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
}

export interface Asset {
  symbol: string;
  name: string;
  market: MarketRegion;
  sector: string;
  currency: CurrencyMode;
  price: number;
  openPrice: number;
  change: number;
  volume: number;
  marketCap: number;
  pe: number;
  eps: number;
  divYield: number;
  beta: number;
  high52: number;
  low52: number;
  history: OhlcBar[];
  flash: '' | 'flash-up' | 'flash-down';
}

export interface MarketIndex {
  id: string;
  name: string;
  tag: string;
  price: number;
  change: number;
  history: OhlcBar[];
  linkSym: string;
  isCurrency: boolean;
}

export interface Holding {
  symbol: string;
  qty: number;
  avgCostUSD: number;
}

export interface PortfolioState {
  cashUSD: number;
  holdings: Holding[];
  initialEquityUSD: number;
  milestoneReached: boolean;
}

export interface PriceAlert {
  id: number;
  symbol: string;
  condition: 'ABOVE' | 'BELOW';
  target: number;
}

export interface TerminalNotification {
  id: string;
  title: string;
  body: string;
  time: string;
  type: 'info' | 'bull' | 'gold' | 'red';
}

export interface ToastItem {
  id: number;
  title: string;
  message: string;
  tone: 'green' | 'red' | 'gold';
}

export interface NewsArticle {
  id: number;
  cat: 'US Markets' | 'Nigeria NGX' | 'Crypto' | 'Macro';
  time: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  ticker: string;
  title: string;
  summary: string;
  body: string;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'bot';
  text?: string;
  typing?: boolean;
  kind?: 'welcome' | 'portfolio' | 'asset';
  assetSymbol?: string;
}
