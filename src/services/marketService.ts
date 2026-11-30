import { DEMO_ASSETS, DEMO_OPTION_CHAIN, DEMO_OVERVIEW } from '../data/demoMarketData';
import { ApiResponse } from '../types/api';
import { MarketOverviewData, OptionContract, UnderlyingAsset } from '../types/market';
import { getApiClientConfig } from './apiClient';

export async function fetchMarketOverview(): Promise<ApiResponse<MarketOverviewData>> {
  const cfg = getApiClientConfig();
  return {
    data: DEMO_OVERVIEW,
    error: null,
    isDemonstrative: true,
    sourceLabel:
      cfg.mode === 'api' && cfg.baseUrl
        ? 'Fallback Demonstrativo (Aguardando mapeamento de rota FastAPI)'
        : 'Conjunto Demonstrativo Local',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchAssetList(): Promise<ApiResponse<UnderlyingAsset[]>> {
  return {
    data: DEMO_ASSETS,
    error: null,
    isDemonstrative: true,
    sourceLabel: 'Conjunto Demonstrativo Local',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchAssetDetail(ticker: string): Promise<ApiResponse<{
  asset: UnderlyingAsset;
  optionChain: OptionContract[];
}>> {
  const normalized = ticker.toUpperCase();
  const asset = DEMO_ASSETS.find((item) => item.ticker === normalized) ?? DEMO_ASSETS[0];
  const optionChain = DEMO_OPTION_CHAIN.filter((opt) => opt.underlyingTicker === asset.ticker);

  return {
    data: { asset, optionChain },
    error: null,
    isDemonstrative: true,
    sourceLabel: 'Conjunto Demonstrativo Local',
    fetchedAt: new Date().toISOString(),
  };
}

export function getAllDemoOptions(): OptionContract[] {
  return DEMO_OPTION_CHAIN;
}
