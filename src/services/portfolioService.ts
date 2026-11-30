import { DEMO_PORTFOLIO_POSITIONS } from '../data/demoExtendedData';
import { ApiResponse } from '../types/api';
import { PortfolioStrategyPosition } from '../types/portfolio';
import { getApiClientConfig } from './apiClient';

export async function fetchPortfolioPositions(): Promise<ApiResponse<PortfolioStrategyPosition[]>> {
  const cfg = getApiClientConfig();
  return {
    data: DEMO_PORTFOLIO_POSITIONS,
    error: null,
    isDemonstrative: true,
    sourceLabel:
      cfg.mode === 'api' && cfg.baseUrl
        ? 'Aguardando mapeamento de rota /carteira (Demonstrativo)'
        : 'Carteira Simulada Demonstrativa',
    fetchedAt: new Date().toISOString(),
  };
}
