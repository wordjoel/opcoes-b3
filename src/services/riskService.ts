import { DEMO_RISK_SUMMARY } from '../data/demoMarketData';
import { ApiResponse } from '../types/api';
import { RiskExposureSummary } from '../types/risk';

export async function fetchRiskSummary(): Promise<ApiResponse<RiskExposureSummary>> {
  return {
    data: DEMO_RISK_SUMMARY,
    error: null,
    isDemonstrative: true,
    sourceLabel: 'Simulação Demonstrativa de Risco',
    fetchedAt: new Date().toISOString(),
  };
}
