export type RankingCategory =
  | 'melhores_oportunidades'
  | 'maior_roi'
  | 'melhor_risco_retorno'
  | 'maior_probabilidade'
  | 'maior_liquidez'
  | 'maior_volatilidade'
  | 'mais_negociadas'
  | 'maiores_altas_quedas'
  | 'dividend_yield'
  | 'fundamentalista';

export interface RankingEntry {
  rank: number;
  symbol: string;
  underlyingTicker: string;
  subtitle: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  primaryNumeric: number;
  secondaryMetricLabel: string;
  secondaryMetricValue: string;
  riskOrTag: string;
  tone: 'positive' | 'negative' | 'warning' | 'info' | 'neutral';
  targetRoute: string;
  isDemonstrative: boolean;
}
