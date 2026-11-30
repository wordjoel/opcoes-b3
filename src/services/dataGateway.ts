import { APP_ENV_CONFIG } from './config';
import { fetchFromBackend, ServiceResult } from './httpClient';
import {
  DEMO_AGENTS,
  DEMO_AGENT_PROPOSALS,
  DEMO_ALERTS,
  DEMO_BANNER_LABEL,
  DEMO_COMPANIES,
  DEMO_CRITERIA_VERSIONS,
  DEMO_DASHBOARD_QUOTES,
  DEMO_GLOBAL_MARKETS,
  DEMO_HERMES_HISTORY,
  DEMO_HERMES_MESSAGES,
  DEMO_MOVERS,
  DEMO_MULTIMEDIA_REPORTS,
  DEMO_RECOMMENDATIONS,
  DEMO_SCANNER_OPPORTUNITIES,
  DEMO_STRATEGY_TEMPLATES,
  buildDemoCandles,
} from '../data/demoFixtures';
import {
  AgentCriteriaVersion,
  AgentProfile,
  AgentProposal,
  CandleBar,
  CompanyFundamental,
  DataSourceMode,
  GlobalMarketAsset,
  HermesAnalysisRecord,
  HermesMessage,
  MarketAlert,
  MarketMover,
  MarketQuote,
  MultimediaReport,
  RecommendationTracking,
  ScannerOpportunity,
  StrategyTemplate,
  Timeframe,
} from '../types/domain';

export const dataGateway = {
  async getDashboardPulse(mode: DataSourceMode): Promise<
    ServiceResult<{
      quotes: MarketQuote[];
      movers: MarketMover[];
      alerts: MarketAlert[];
      mainCandles: CandleBar[];
    }>
  > {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/market/dashboard-pulse');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: {
        quotes: DEMO_DASHBOARD_QUOTES,
        movers: DEMO_MOVERS,
        alerts: DEMO_ALERTS,
        mainCandles: buildDemoCandles('IBOV', '1D'),
      },
    };
  },

  async getCandles(
    mode: DataSourceMode,
    symbol: string,
    timeframe: Timeframe
  ): Promise<ServiceResult<CandleBar[]>> {
    if (mode === 'production') {
      const base = APP_ENV_CONFIG.marketFeedUrl || APP_ENV_CONFIG.apiBaseUrl;
      return fetchFromBackend(
        base,
        `/api/market/candles?symbol=${encodeURIComponent(symbol)}&timeframe=${encodeURIComponent(timeframe)}`
      );
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: buildDemoCandles(symbol, timeframe),
    };
  },

  async getScannerOpportunities(
    mode: DataSourceMode
  ): Promise<ServiceResult<ScannerOpportunity[]>> {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/options/scanner');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: DEMO_SCANNER_OPPORTUNITIES,
    };
  },

  async getStrategyTemplates(
    mode: DataSourceMode
  ): Promise<ServiceResult<StrategyTemplate[]>> {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/options/templates');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: DEMO_STRATEGY_TEMPLATES,
    };
  },

  async getHermesWorkspace(mode: DataSourceMode): Promise<
    ServiceResult<{
      messages: HermesMessage[];
      history: HermesAnalysisRecord[];
    }>
  > {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/hermes/workspace');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: {
        messages: DEMO_HERMES_MESSAGES,
        history: DEMO_HERMES_HISTORY,
      },
    };
  },

  async sendHermesPrompt(
    mode: DataSourceMode,
    prompt: string,
    contextAsset?: string
  ): Promise<ServiceResult<HermesMessage>> {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/hermes/chat', {
        method: 'POST',
        body: JSON.stringify({ prompt, contextAsset }),
      });
    }
    const lower = prompt.toLowerCase();
    let reply =
      'Solicitação recebida em Modo Demonstração. No ambiente conectado ao backend B3 Opções Pro, o Hermes consultará o provedor de IA configurado no servidor e consolidará a resposta dos 8 agentes.';
    if (lower.includes('petr4') || lower.includes('alta')) {
      reply =
        '[DEMONSTRAÇÃO] Em PETR4 (R$ 38,42), a Trava de Alta L380/L400 mantém relação risco/retorno favorável com perda máxima limitada a R$ 86,00 no lote padrão de 100 unidades. Consulte o Scanner B3 para validar liquidez.';
    } else if (lower.includes('risco') || lower.includes('condor')) {
      reply =
        '[DEMONSTRAÇÃO] O Iron Condor em BOVA11 opera faixa lateral entre R$ 122 e R$ 130 com ganho máximo de R$ 194,00 por lote de 100 unidades e risco travado nas pontas.';
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: {
        id: `hm-${Date.now()}`,
        role: 'hermes',
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ' BRT',
        category: 'pesquisa',
        content: reply,
        attachments: [{ label: 'Abrir Scanner B3', targetPage: 'scanner' }],
      },
    };
  },

  async getAgentsData(mode: DataSourceMode): Promise<
    ServiceResult<{
      agents: AgentProfile[];
      proposals: AgentProposal[];
    }>
  > {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/agents');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: {
        agents: DEMO_AGENTS,
        proposals: DEMO_AGENT_PROPOSALS,
      },
    };
  },

  async getRecommendations(
    mode: DataSourceMode
  ): Promise<ServiceResult<RecommendationTracking[]>> {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/monitoring/recommendations');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: DEMO_RECOMMENDATIONS,
    };
  },

  async getCriteriaVersions(
    mode: DataSourceMode
  ): Promise<ServiceResult<AgentCriteriaVersion[]>> {
    if (mode === 'production') {
      return fetchFromBackend(APP_ENV_CONFIG.apiBaseUrl, '/api/agents/criteria-versions');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: DEMO_CRITERIA_VERSIONS,
    };
  },

  async getCompanyRankings(
    mode: DataSourceMode
  ): Promise<ServiceResult<CompanyFundamental[]>> {
    if (mode === 'production') {
      const base = APP_ENV_CONFIG.marketFeedUrl || APP_ENV_CONFIG.apiBaseUrl;
      return fetchFromBackend(base, '/api/fundamentals/rankings');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: DEMO_COMPANIES,
    };
  },

  async getGlobalMarkets(
    mode: DataSourceMode
  ): Promise<ServiceResult<GlobalMarketAsset[]>> {
    if (mode === 'production') {
      const base = APP_ENV_CONFIG.marketFeedUrl || APP_ENV_CONFIG.apiBaseUrl;
      return fetchFromBackend(base, '/api/market/global');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: DEMO_GLOBAL_MARKETS,
    };
  },

  async getMultimediaReports(
    mode: DataSourceMode
  ): Promise<ServiceResult<MultimediaReport[]>> {
    if (mode === 'production') {
      const base = APP_ENV_CONFIG.mediaServiceUrl || APP_ENV_CONFIG.apiBaseUrl;
      return fetchFromBackend(base, '/api/media/reports');
    }
    return {
      ok: true,
      isDemo: true,
      sourceLabel: DEMO_BANNER_LABEL,
      data: DEMO_MULTIMEDIA_REPORTS,
    };
  },
};
