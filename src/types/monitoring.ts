export type AlertConditionType =
  | 'PRECO_ACIMA'
  | 'PRECO_ABAIXO'
  | 'IV_ACIMA'
  | 'IV_ABAIXO'
  | 'VENCIMENTO_PROXIMO';

export interface WatchlistAssetItem {
  ticker: string;
  companyName: string;
  spotPrice: number;
  changePercent: number;
  ivCurrent: number;
  ivRank: number;
  isFavorite: boolean;
  note: string;
  isDemonstrative: boolean;
}

export interface MonitoredOptionItem {
  optionTicker: string;
  underlyingTicker: string;
  type: 'CALL' | 'PUT';
  strike: number;
  expirationDate: string;
  daysToExpiration: number;
  premium: number;
  impliedVolatility: number;
  delta: number;
  isDemonstrative: boolean;
}

export interface AlertRule {
  id: string;
  targetTicker: string;
  conditionType: AlertConditionType;
  thresholdValue: number;
  unit: 'BRL' | '%' | 'dias';
  active: boolean;
  createdAt: string;
  description: string;
}

export interface NotificationLogEntry {
  id: string;
  title: string;
  message: string;
  ticker: string;
  severity: 'info' | 'warning' | 'alert';
  timestamp: string;
  read: boolean;
  isDemonstrative: boolean;
}
