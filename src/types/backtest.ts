export interface BacktestConfig {
  ticker: string;
  strategyId: string;
  startDate: string;
  endDate: string;
  initialCapital: number;
  targetDelta: number;
  daysToExpirationEntry: number;
  stopLossPercent: number;
  takeProfitPercent: number;
}

export interface BacktestMetrics {
  winRatePercent: number;
  cumulativeReturnPercent: number;
  maxDrawdownPercent: number;
  totalTrades: number;
  averageTradeResult: number;
  profitFactor: number;
  sharpeRatio: number;
}

export interface BacktestEquityPoint {
  date: string;
  equity: number;
  benchmarkEquity: number;
  drawdownPercent: number;
}

export interface BacktestResult {
  config: BacktestConfig;
  metrics: BacktestMetrics;
  equityCurve: BacktestEquityPoint[];
  comparisonStrategies: Array<{
    strategyName: string;
    winRatePercent: number;
    cumulativeReturnPercent: number;
    maxDrawdownPercent: number;
    totalTrades: number;
  }>;
  executedAt: string;
  sourceEngine: string;
}
