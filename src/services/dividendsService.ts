import {
  DEMO_DIVIDEND_EVENTS,
  DEMO_DIVIDEND_HISTORY,
  DEMO_DIVIDEND_RADAR,
} from '../data/demoExtendedData';
import { ApiResponse } from '../types/api';
import {
  DividendEvent,
  DividendHistoryEntry,
  DividendRadarSignal,
} from '../types/dividends';
import { getApiClientConfig } from './apiClient';

export interface DividendsSnapshot {
  events: DividendEvent[];
  history: DividendHistoryEntry[];
  radar: DividendRadarSignal[];
  isDemonstrative: boolean;
}

export async function fetchDividendsSnapshot(): Promise<ApiResponse<DividendsSnapshot>> {
  const cfg = getApiClientConfig();
  return {
    data: {
      events: DEMO_DIVIDEND_EVENTS,
      history: DEMO_DIVIDEND_HISTORY,
      radar: DEMO_DIVIDEND_RADAR,
      isDemonstrative: true,
    },
    error: null,
    isDemonstrative: true,
    sourceLabel:
      cfg.mode === 'api' && cfg.baseUrl
        ? 'Aguardando mapeamento de rota /dividendos (Demonstrativo)'
        : 'Agenda Demonstrativa de Proventos B3',
    fetchedAt: new Date().toISOString(),
  };
}
