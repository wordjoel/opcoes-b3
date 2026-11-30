export interface MarketIndicator {
  id: string;
  symbol: string;
  name: string;
  value: number;
  unit: 'pts' | 'BRL' | '%' | 'index';
  changePercent: number;
  changeAbsolute: number;
  referenceLabel: string;
  isDemonstrative: boolean;
}

export interface CandlePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  impliedVolatility: number;
}

export interface TechnicalSummary {
  rsi14: number;
  sma20: number;
  sma50: number;
  ema9: number;
  atr14: number;
  ivRank: number;
  ivPercentile: number;
  hv20: number;
  trendBias: 'Alta' | 'Neutro' | 'Baixa';
}

export type OptionType = 'CALL' | 'PUT';
export type OptionExerciseStyle = 'Americana' | 'Europeia';
export type Moneyness = 'ITM' | 'ATM' | 'OTM';

export interface OptionContract {
  ticker: string;
  underlyingTicker: string;
  type: OptionType;
  style: OptionExerciseStyle;
  strike: number;
  expirationDate: string;
  daysToExpiration: number;
  premium: number;
  bid: number;
  ask: number;
  volumeFinancial: number;
  tradesCount: number;
  openInterest: number;
  impliedVolatility: number;
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
  moneyness: Moneyness;
  liquidityScore: number; // 0 to 100
  isDemonstrative: boolean;
}

export interface UnderlyingAsset {
  ticker: string;
  companyName: string;
  sector: string;
  spotPrice: number;
  changePercent: number;
  changeAbsolute: number;
  dayHigh: number;
  dayLow: number;
  volumeFinancial: number;
  ivCurrent: number;
  ivRank: number;
  hv20: number;
  optionsCount: number;
  technical: TechnicalSummary;
  candles: CandlePoint[];
  isDemonstrative: boolean;
}

export interface MarketOverviewData {
  indicators: MarketIndicator[];
  assets: UnderlyingAsset[];
  performanceSeries: Array<{
    label: string;
    portfolioSimulated: number;
    ibovBenchmark: number;
    cdiBenchmark: number;
  }>;
  isDemonstrative: boolean;
}
