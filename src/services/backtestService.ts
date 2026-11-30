import { ApiResponse } from '../types/api';
import { BacktestConfig, BacktestResult } from '../types/backtest';
import { getApiClientConfig } from './apiClient';

/**
 * Serviço de Backtesting.
 * REGRA OBRIGATÓRIA: Não inventar resultados históricos da B3.
 * Enquanto a integração com o backend FastAPI + Turso não for conectada via Kilo Code,
 * retorna explicitamente estado de indisponibilidade de base histórica real.
 */
export async function executeHistoricalBacktest(
  _config: BacktestConfig
): Promise<ApiResponse<BacktestResult>> {
  const cfg = getApiClientConfig();
  return {
    data: null,
    error: {
      code: 'HISTORICAL_BACKEND_REQUIRED',
      message:
        cfg.mode === 'api' && cfg.baseUrl
          ? 'Endpoint de backtesting histórico ainda não mapeado no adaptador de integração.'
          : 'Base histórica real da B3 (FastAPI + Turso) não conectada nesta etapa. Resultados históricos não são simulados artificialmente.',
      retryable: false,
    },
    isDemonstrative: false,
    sourceLabel: 'Motor Histórico FastAPI + Turso (Pendente de Integração)',
    fetchedAt: new Date().toISOString(),
  };
}
