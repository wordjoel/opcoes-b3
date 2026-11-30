import { DEMO_OPPORTUNITIES } from '../data/demoMarketData';
import { ApiResponse } from '../types/api';
import { ScannerFilters, ScannerOpportunity } from '../types/scanner';

export function filterAndSortOpportunities(
  items: ScannerOpportunity[],
  filters: ScannerFilters
): ScannerOpportunity[] {
  const q = filters.tickerQuery.trim().toUpperCase();

  const filtered = items.filter((item) => {
    if (
      q &&
      !item.underlyingTicker.includes(q) &&
      !item.optionTicker.includes(q) &&
      !item.strategyHint.toUpperCase().includes(q)
    ) {
      return false;
    }
    if (filters.optionType !== 'ALL' && item.optionType !== filters.optionType) {
      return false;
    }
    if (filters.expirationDate !== 'ALL' && item.expirationDate !== filters.expirationDate) {
      return false;
    }
    if (filters.riskLevel !== 'ALL' && item.riskLevel !== filters.riskLevel) {
      return false;
    }
    if (item.liquidityScore < filters.minLiquidity) {
      return false;
    }
    if (item.estimatedProbability < filters.minProbability) {
      return false;
    }
    if (item.potentialRoi < filters.minRoi) {
      return false;
    }
    if (item.impliedVolatility > filters.maxVolatility) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    switch (filters.sortBy) {
      case 'potentialRoi':
        return b.potentialRoi - a.potentialRoi;
      case 'riskRewardRatio':
        return b.riskRewardRatio - a.riskRewardRatio;
      case 'liquidityScore':
        return b.liquidityScore - a.liquidityScore;
      case 'estimatedProbability':
        return b.estimatedProbability - a.estimatedProbability;
      case 'riskScore':
        return a.riskScore - b.riskScore;
      default:
        return a.rankPosition - b.rankPosition;
    }
  });

  return sorted.map((item, idx) => ({
    ...item,
    rankPosition: idx + 1,
  }));
}

export async function fetchScannerOpportunities(): Promise<ApiResponse<ScannerOpportunity[]>> {
  return {
    data: DEMO_OPPORTUNITIES,
    error: null,
    isDemonstrative: true,
    sourceLabel: 'Scanner Demonstrativo Local',
    fetchedAt: new Date().toISOString(),
  };
}
