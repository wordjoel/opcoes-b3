import { OptionType } from './market';
import { RiskLevel } from './scanner';

export type MarketOutlook = 'Alta' | 'Baixa' | 'Lateralidade' | 'Volatilidade' | 'Proteção';
export type StrategySide = 'COMPRA' | 'VENDA';

export interface StrategyLegTemplate {
  side: StrategySide;
  type: OptionType | 'ATIVO';
  strikeOffsetPercent: number; // e.g. 0 for ATM, +0.05 for +5% OTM
  quantityRatio: number;
  expirationOffsetDays?: number;
}

export interface OptionStrategyCatalogItem {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  outlook: MarketOutlook;
  riskProfile: RiskLevel;
  complexity: 'Básica' | 'Intermediária' | 'Avançada';
  description: string;
  objective: string;
  idealScenario: string;
  maxRiskDescription: string;
  maxGainDescription: string;
  breakEvenDescription: string;
  indicativeRoiRange: string;
  legsCount: number;
  legsTemplate: StrategyLegTemplate[];
  referenceSpot: number;
}

export interface StrategyLeg {
  id: string;
  optionTicker: string;
  side: StrategySide;
  type: OptionType | 'ATIVO';
  strike: number;
  premium: number;
  quantity: number;
  daysToExpiration: number;
  impliedVolatility: number;
}

export interface PayoffDataPoint {
  spotPrice: number;
  expirationPnl: number;
  currentPnl: number;
}

export interface StrategySimulationMetrics {
  netPremiumTotal: number; // positive = credit, negative = debit
  maxGain: number | 'Ilimitado';
  maxLoss: number | 'Ilimitada';
  breakEvens: number[];
  potentialRoiPercent: number | null;
  capitalRequired: number;
  portfolioDelta: number;
  portfolioGamma: number;
  portfolioTheta: number;
  portfolioVega: number;
  portfolioRho: number;
}
