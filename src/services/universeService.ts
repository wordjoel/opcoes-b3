import { DEMO_B3_UNIVERSE } from '../data/demoExtendedData';
import { ApiResponse, PaginatedResult } from '../types/api';
import { B3UniverseAsset } from '../types/universe';
import { getApiClientConfig } from './apiClient';

export interface UniverseFilterParams {
  query?: string;
  sector?: string;
  onlyWithOptions?: boolean;
  minLiquidity?: number;
  minIv?: number;
  maxIv?: number;
  onlyFavorites?: boolean;
  favoriteTickers?: string[];
  sortBy?: 'liquidityScore' | 'ivCurrent' | 'volumeFinancial' | 'dividendYield' | 'changePercent';
  page?: number;
  pageSize?: number;
}

export async function fetchB3Universe(
  params: UniverseFilterParams = {}
): Promise<ApiResponse<PaginatedResult<B3UniverseAsset>>> {
  const cfg = getApiClientConfig();
  const q = (params.query ?? '').trim().toUpperCase();
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.max(1, params.pageSize ?? 8);

  const filtered = DEMO_B3_UNIVERSE.filter((asset) => {
    if (
      q &&
      !asset.ticker.includes(q) &&
      !asset.companyName.toUpperCase().includes(q) &&
      !asset.sector.toUpperCase().includes(q)
    ) {
      return false;
    }
    if (params.sector && params.sector !== 'ALL' && asset.sector !== params.sector) {
      return false;
    }
    if (params.onlyWithOptions && !asset.hasOptions) {
      return false;
    }
    if (params.minLiquidity && asset.liquidityScore < params.minLiquidity) {
      return false;
    }
    if (params.minIv !== undefined && asset.ivCurrent < params.minIv) {
      return false;
    }
    if (params.maxIv !== undefined && asset.ivCurrent > params.maxIv) {
      return false;
    }
    if (params.onlyFavorites && params.favoriteTickers && !params.favoriteTickers.includes(asset.ticker)) {
      return false;
    }
    return true;
  });

  const sortBy = params.sortBy ?? 'liquidityScore';
  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'ivCurrent':
        return b.ivCurrent - a.ivCurrent;
      case 'volumeFinancial':
        return b.volumeFinancial - a.volumeFinancial;
      case 'dividendYield':
        return b.fundamental.dividendYield12m - a.fundamental.dividendYield12m;
      case 'changePercent':
        return b.changePercent - a.changePercent;
      case 'liquidityScore':
      default:
        return b.liquidityScore - a.liquidityScore;
    }
  });

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    data: {
      items: sorted.slice(start, start + pageSize),
      total,
      page: safePage,
      pageSize,
      totalPages,
    },
    error: null,
    isDemonstrative: true,
    sourceLabel:
      cfg.mode === 'api' && cfg.baseUrl
        ? 'Aguardando mapeamento de rota /universo (Demonstrativo)'
        : 'Base Demonstrativa Local (Universo B3)',
    fetchedAt: new Date().toISOString(),
  };
}

export function getAllUniverseAssetsSnapshot(): B3UniverseAsset[] {
  return DEMO_B3_UNIVERSE;
}
