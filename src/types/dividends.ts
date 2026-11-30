export type DividendEventType = 'DIVIDENDO' | 'JCP' | 'RENDIMENTO';
export type DividendStatus = 'Aprovado' | 'Previsto' | 'Pago';
export type OptionImpactSeverity = 'Alto' | 'Moderado' | 'Baixo';

export interface DividendEvent {
  id: string;
  ticker: string;
  companyName: string;
  eventType: DividendEventType;
  status: DividendStatus;
  dataCom: string;
  dataEx: string;
  paymentDate: string;
  valuePerShare: number;
  yieldOnPricePercent: number;
  optionImpactSeverity: OptionImpactSeverity;
  optionImpactSummary: string;
  isDemonstrative: boolean;
}

export interface DividendHistoryEntry {
  ticker: string;
  year: number;
  totalPerShare: number;
  dividendYieldPercent: number;
  payoutRatioPercent: number;
}

export interface DividendRadarSignal {
  id: string;
  ticker: string;
  title: string;
  description: string;
  daysToDataCom: number;
  affectedStrategyHint: string;
  severity: OptionImpactSeverity;
  isDemonstrative: boolean;
}
