export type PageId =
  | 'dashboard'
  | 'market-monitor'
  | 'scanner'
  | 'strategies'
  | 'hermes'
  | 'agents'
  | 'monitoring'
  | 'history'
  | 'rankings'
  | 'global-markets'
  | 'reports'
  | 'settings';

export type DataSourceMode = 'demo' | 'production';

export type DataAvailabilityStatus = 'disponivel' | 'indisponivel' | 'aguardando_backend' | 'offline';

export interface MarketQuote {
  symbol: string;
  name: string;
  category: 'indice' | 'acao_br' | 'moeda' | 'etf' | 'volatilidade' | 'internacional';
  price: number | null;
  changePercent: number | null;
  changeAbs: number | null;
  volumeLabel: string;
  unit?: string;
  source: string;
  updatedAt: string;
  status: DataAvailabilityStatus;
  sparkline?: number[];
}

export interface CandleBar {
  time: string | number; // YYYY-MM-DD ou UTCTimestamp em segundos
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type Timeframe = '5m' | '15m' | '1h' | '1D' | '1S';

export interface MarketMover {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  volume: string;
  direction: 'alta' | 'baixa';
}

export interface MarketAlert {
  id: string;
  title: string;
  asset: string;
  severity: 'info' | 'atencao' | 'alta' | 'critico';
  timestamp: string;
  source: string;
}

export type OptionType = 'CALL' | 'PUT' | 'ACAO';
export type LegSide = 'COMPRA' | 'VENDA';

export type StrategyType =
  | 'trava_alta'
  | 'trava_baixa'
  | 'borboleta'
  | 'condor'
  | 'fence'
  | 'straddle'
  | 'strangle'
  | 'collar';

export interface OptionLeg {
  id: string;
  optionCode: string;
  type: OptionType;
  side: LegSide;
  strike: number;
  premium: number; // per unit in BRL
  expiration: string;
  contractUnit: number; // B3 standard = 100
  delta?: number;
  impliedVol?: number;
}

export type ValidationStatus =
  | 'validada'
  | 'em_analise'
  | 'liquidez_baixa'
  | 'dados_incompletos';

export interface ScannerOpportunity {
  id: string;
  asset: string;
  spotPrice: number | null;
  direction: 'ALTA' | 'BAIXA' | 'NEUTRA' | 'VOLATILIDADE';
  strategyType: StrategyType;
  strategyLabel: string;
  legs: OptionLeg[];
  buyStrikeSummary: string;
  sellStrikeSummary: string;
  expiration: string;
  netPremiumPerUnit: number | null; // negative = debit, positive = credit
  maxGainLot100: number | null;
  maxLossLot100: number | null;
  breakEven: string;
  riskRewardRatio: string;
  liquidityLabel: string;
  liquidityScore: 'Alta' | 'Moderada' | 'Baixa' | 'Indisponível';
  validationStatus: ValidationStatus;
  unavailableReason?: string;
  updatedAt: string;
  source: string;
}

export interface StrategyTemplate {
  id: string;
  type: StrategyType;
  name: string;
  bias: 'Alta' | 'Baixa' | 'Neutra' | 'Volatilidade';
  asset: string;
  spotPrice: number;
  expiration: string;
  legs: OptionLeg[];
  thesis: string;
}

export type HermesProvider = 'Backend Orchestrator' | 'OpenAI (via Backend)' | 'Gemini (via Backend)' | 'Anthropic (via Backend)' | 'Local / Ollama (via Backend)';

export interface HermesMessage {
  id: string;
  role: 'user' | 'hermes';
  content: string;
  timestamp: string;
  category?: 'pesquisa' | 'recomendacao' | 'alerta' | 'relatorio';
  attachments?: { label: string; targetPage?: PageId; symbol?: string }[];
}

export interface HermesAnalysisRecord {
  id: string;
  title: string;
  type: 'Pesquisa' | 'Recomendação' | 'Alerta' | 'Relatório';
  asset: string;
  summary: string;
  timestamp: string;
  confidenceLabel: string;
}

export type AgentDomain =
  | 'pesquisa_mercado'
  | 'analise_fundamentalista'
  | 'analise_quantitativa'
  | 'especialista_opcoes'
  | 'gestao_risco'
  | 'monitoramento'
  | 'mercados_internacionais'
  | 'criptomoedas';

export type AgentState = 'ativo' | 'pausado' | 'executando' | 'erro';

export interface AgentProfile {
  id: string;
  domain: AgentDomain;
  name: string;
  role: string;
  state: AgentState;
  lastActivity: string;
  activeTasks: string[];
  lastResult: string;
  winRatePct: number;
  avgReturnPct: number;
  latencyLabel: string;
  criteriaVersion: string;
  history: { timestamp: string; event: string; outcome: string }[];
}

export interface AgentProposal {
  id: string;
  proposedName: string;
  domainLabel: string;
  rationale: string;
  expectedMetric: string;
  proposedBy: string;
  createdAt: string;
  status: 'pendente' | 'aprovada_fila' | 'descartada';
}

export type RecommendationStatus =
  | 'em_analise'
  | 'validada'
  | 'aprovada_usuario'
  | 'em_monitoramento'
  | 'encerrada'
  | 'rejeitada';

export interface TrackingPoint {
  date: string;
  previsto: number; // % or BRL normalized
  realizado: number;
}

export interface RecommendationTracking {
  id: string;
  indicatedAt: string;
  agentName: string;
  asset: string;
  strategyName: string;
  expectedScenario: string;
  referencePrice: number;
  currentResultPct: number;
  currentResultBrl100: number;
  finalResultPct: number | null;
  finalResultBrl100: number | null;
  justification: string;
  status: RecommendationStatus;
  executionMode: 'simulacao_100' | 'execucao_real';
  historyEvents: { date: string; note: string; status: RecommendationStatus }[];
  comparisonSeries: TrackingPoint[];
}

export interface AgentCriteriaVersion {
  version: string;
  date: string;
  agentScope: string;
  summary: string;
  impactNote: string;
}

export interface CompanyFundamental {
  ticker: string;
  name: string;
  sector: string;
  price: number;
  marketCapBrlBi: number;
  revenueBrlBi: number;
  netProfitBrlBi: number;
  dividendYieldPct: number;
  roePct: number;
  roicPct: number;
  pl: number;
  evEbitda: number;
  netMarginPct: number;
  source: string;
  updatedAt: string;
  evolution: { year: string; revenueBi: number; profitBi: number }[];
  dividends: { year: string; dyPct: number; paidPerShare: number }[];
}

export interface GlobalMarketAsset {
  id: string;
  symbol: string;
  name: string;
  group: 'acoes_br' | 'acoes_us' | 'indices' | 'moedas' | 'commodities' | 'cripto';
  price: number;
  currency: 'BRL' | 'USD' | 'PTS';
  changePercent: number;
  source: string;
  updatedAt: string;
  sparkline: number[];
}

export interface MultimediaReport {
  id: string;
  mediaType: 'audio' | 'video';
  category:
    | 'resumo_diario'
    | 'analise_oportunidades'
    | 'explicacao_estrategias'
    | 'alertas_importantes'
    | 'resultado_recomendacoes'
    | 'apresentacao_graficos';
  title: string;
  durationSec: number;
  durationLabel: string;
  createdAt: string;
  coverImage: string;
  summary: string;
  transcript: string;
  chapters?: { timeSec: number; label: string; highlightMetric: string }[];
  backendAudioUrl?: string;
  backendVideoUrl?: string;
}

export interface IntegrationEndpointStatus {
  id: string;
  name: string;
  envVar: string;
  configured: boolean;
  description: string;
  contractPath: string;
}
