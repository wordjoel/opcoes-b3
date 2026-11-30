import { IntegrationEndpointStatus } from '../types/domain';

export const APP_ENV_CONFIG = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '',
  hermesWsUrl: (import.meta.env.VITE_HERMES_WS_URL as string | undefined)?.trim() || '',
  marketFeedUrl: (import.meta.env.VITE_MARKET_FEED_URL as string | undefined)?.trim() || '',
  mediaServiceUrl: (import.meta.env.VITE_MEDIA_SERVICE_URL as string | undefined)?.trim() || '',
  vapidPublicKey: (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined)?.trim() || '',
  appEnv: (import.meta.env.VITE_APP_ENV as string | undefined)?.trim() || 'development',
};

export function getIntegrationStatuses(): IntegrationEndpointStatus[] {
  return [
    {
      id: 'b3-backend',
      name: 'Backend B3 Opções Pro (Core & Turso)',
      envVar: 'VITE_API_BASE_URL',
      configured: Boolean(APP_ENV_CONFIG.apiBaseUrl),
      description: 'API principal para scanner, travas, monitoramento, histórico e persistência Turso.',
      contractPath: '/docs/OPENCODE_INTEGRATION_CONTRACTS.md#core-api',
    },
    {
      id: 'market-feed',
      name: 'Feed de Mercado & Fundamentalistas',
      envVar: 'VITE_MARKET_FEED_URL',
      configured: Boolean(APP_ENV_CONFIG.marketFeedUrl),
      description: 'Cotações B3/Globais, candles OHLCV, volatilidade implícita e indicadores CVM/B3.',
      contractPath: '/docs/OPENCODE_INTEGRATION_CONTRACTS.md#market-feed',
    },
    {
      id: 'hermes-ws',
      name: 'Orquestrador Hermes & Provedores IA',
      envVar: 'VITE_HERMES_WS_URL',
      configured: Boolean(APP_ENV_CONFIG.hermesWsUrl),
      description: 'Streaming conversacional, coordenação dos 8 agentes especializados e propostas.',
      contractPath: '/docs/OPENCODE_INTEGRATION_CONTRACTS.md#hermes',
    },
    {
      id: 'media-service',
      name: 'Geração Multimídia (Áudio & Vídeo)',
      envVar: 'VITE_MEDIA_SERVICE_URL',
      configured: Boolean(APP_ENV_CONFIG.mediaServiceUrl),
      description: 'Pipeline TTS/síntese de briefings diários e renderização de relatórios em vídeo.',
      contractPath: '/docs/OPENCODE_INTEGRATION_CONTRACTS.md#media',
    },
    {
      id: 'push-notifications',
      name: 'Web Push Notifications (VAPID)',
      envVar: 'VITE_VAPID_PUBLIC_KEY',
      configured: Boolean(APP_ENV_CONFIG.vapidPublicKey),
      description: 'Chave pública para assinatura push no Service Worker sem exposição de segredos.',
      contractPath: '/docs/OPENCODE_INTEGRATION_CONTRACTS.md#push',
    },
  ];
}
