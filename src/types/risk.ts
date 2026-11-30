export interface PortfolioGreeksSummary {
  delta: number;
  gamma: number;
  theta: number;
  vega: number;
  rho: number;
  weightedIV: number;
}

export interface StressScenario {
  id: string;
  label: string;
  spotShockPercent: number;
  ivShockPercent: number;
  daysElapsed: number;
  estimatedPnl: number;
  estimatedReturnOnRisk: number;
  severity: 'Favorável' | 'Atenção' | 'Crítico';
}

export interface RiskExposureSummary {
  totalNotionalExposure: number;
  capitalAtRisk: number;
  maxTheoreticalLoss: number;
  potentialGainTarget: number;
  riskRewardRatio: number;
  marginEstimated: number;
  greeks: PortfolioGreeksSummary;
  assetBreakdown: Array<{
    ticker: string;
    exposureValue: number;
    maxRiskValue: number;
    sharePercent: number;
    ivCurrent: number;
  }>;
  stressScenarios: StressScenario[];
  isDemonstrative: boolean;
}
