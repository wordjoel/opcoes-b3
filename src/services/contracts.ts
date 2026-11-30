import {
  AgentProfile,
  AgentProposal,
  CandleBar,
  CompanyFundamental,
  GlobalMarketAsset,
  HermesAnalysisRecord,
  HermesMessage,
  MarketAlert,
  MarketMover,
  MarketQuote,
  MultimediaReport,
  RecommendationTracking,
  ScannerOpportunity,
  Timeframe,
} from '../types/domain';

/**
 * Contratos oficiais de integração Front-end <-> Backend B3 Opções Pro (OpenCode).
 * Nenhuma chave privada ou token de banco (Turso/AI Keys) reside no navegador.
 */
export interface B3ProApiContracts {
  // 1. Mercado e Gráficos
  getDashboardPulse(): Promise<{
    quotes: MarketQuote[];
    movers: MarketMover[];
    alerts: MarketAlert[];
    mainCandles: CandleBar[];
  }>;
  getCandles(symbol: string, timeframe: Timeframe): Promise<CandleBar[]>;
  getGlobalMarkets(): Promise<GlobalMarketAsset[]>;

  // 2. Scanner & Estratégias com Opções (Padrão 100 un./perna na simulação)
  getScannerOpportunities(): Promise<ScannerOpportunity[]>;
  sendOrderToRealExecution(payload: {
    opportunityId?: string;
    strategyName: string;
    asset: string;
    lotMultiplier: number;
    maxLossLimitBrl?: number;
  }): Promise<{ orderIntentId: string; status: string }>;

  // 3. Hermes & Central de Agentes
  sendHermesPrompt(payload: {
    prompt: string;
    contextAsset?: string;
  }): Promise<HermesMessage>;
  getHermesHistory(): Promise<HermesAnalysisRecord[]>;
  getAgents(): Promise<AgentProfile[]>;
  toggleAgentState(agentId: string, nextState: 'ativo' | 'pausado'): Promise<AgentProfile>;
  getAgentProposals(): Promise<AgentProposal[]>;
  submitAgentProposalDecision(proposalId: string, decision: 'aprovada_fila' | 'descartada'): Promise<void>;

  // 4. Monitoramento & Histórico (Previsto x Realizado)
  getRecommendations(): Promise<RecommendationTracking[]>;
  getPerformanceHistory(): Promise<{
    recommendations: RecommendationTracking[];
  }>;

  // 5. Rankings & Fundamentalistas
  getCompanyRankings(): Promise<CompanyFundamental[]>;

  // 6. Relatórios Multimídia
  getMultimediaReports(): Promise<MultimediaReport[]>;
}
