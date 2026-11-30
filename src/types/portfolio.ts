export type PortfolioPositionStatus = 'Simulada' | 'Monitorada';

export interface PortfolioStrategyPosition {
  id: string;
  strategyName: string;
  underlyingTicker: string;
  contractsCount: number;
  expirationDate: string;
  daysToExpiration: number;
  entryPrice: number;
  investedAmount: number;
  creditReceived: number;
  maxProfit: number | 'Ilimitado';
  maxLoss: number | 'Ilimitada';
  breakEvenLabel: string;
  potentialRoiPercent: number;
  estimatedProbability: number;
  liquidityScore: number;
  greeks: {
    delta: number;
    gamma: number;
    theta: number;
    vega: number;
  };
  status: PortfolioPositionStatus;
  isDemonstrative: boolean;
}
