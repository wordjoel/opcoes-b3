import { Moneyness, OptionType } from './market';

export type RiskLevel = 'Baixo' | 'Moderado' | 'Elevado';

export type ScannerSortKey =
  | 'potentialRoi'
  | 'riskRewardRatio'
  | 'liquidityScore'
  | 'estimatedProbability'
  | 'riskScore';

export interface ScannerOpportunity {
  id: string;
  optionTicker: string;
  underlyingTicker: string;
  underlyingSpot: number;
  optionType: OptionType;
  strategyHint: string;
  expirationDate: string;
  daysToExpiration: number;
  strike: number;
  premium: number;
  volumeFinancial: number;
  openInterest: number;
  liquidityScore: number; // 0-100
  impliedVolatility: number;
  estimatedProbability: number; // 0-100%
  potentialRoi: number; // %
  riskRewardRatio: number; // e.g. 2.8 means 2.8:1
  maxRiskPerContract: number; // BRL
  riskLevel: RiskLevel;
  riskScore: number; // 1-100 (lower = less risk exposure)
  moneyness: Moneyness;
  delta: number;
  theta: number;
  rankPosition: number;
  classificationTier: 'Alta Seletividade' | 'Equilibrada' | 'Especulativa';
  isDemonstrative: boolean;
}

export interface ScannerFilters {
  tickerQuery: string;
  optionType: 'ALL' | OptionType;
  expirationDate: string; // 'ALL' or ISO date
  riskLevel: 'ALL' | RiskLevel;
  minLiquidity: number;
  minProbability: number;
  minRoi: number;
  maxVolatility: number;
  sortBy: ScannerSortKey;
}
