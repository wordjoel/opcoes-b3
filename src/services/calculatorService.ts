import { OptionType } from '../types/market';
import { StrategyLeg } from '../types/strategy';
import {
  buildPayoffCurve,
  calculateBlackScholes,
  computeStrategyMetrics,
} from '../utils/blackScholes';
import { getApiClientConfig } from './apiClient';

export interface CalculatorExecutionResult<T> {
  result: T;
  sourceMode: 'backend_verified' | 'local_preview';
  notice: string;
}

/**
 * Camada centralizada para o módulo de Calculadoras.
 * Quando o backend FastAPI for conectado via Kilo Code, os endpoints autoritativos do servidor
 * substituirão a pré-visualização matemática local para evitar qualquer divergência de arredondamento ou regras B3.
 */
export function runBlackScholesAndGreeksPreview(params: {
  spot: number;
  strike: number;
  daysToExpiration: number;
  volatilityPercent: number;
  riskFreeRatePercent: number;
  optionType: OptionType;
}) {
  const cfg = getApiClientConfig();
  const res = calculateBlackScholes(
    params.spot,
    params.strike,
    params.daysToExpiration,
    params.volatilityPercent,
    params.riskFreeRatePercent,
    params.optionType
  );
  return {
    result: res,
    sourceMode: 'local_preview' as const,
    notice:
      cfg.mode === 'api' && cfg.baseUrl
        ? 'Pré-visualização local exibida; conecte o endpoint definitivo de precificação no backend FastAPI para cálculo oficial.'
        : 'Pré-visualização matemática Black-Scholes-Merton local. O cálculo definitivo será delegado ao backend quando conectado.',
  };
}

export function runPayoffAndRoiPreview(params: {
  legs: StrategyLeg[];
  spot: number;
  riskFreeRatePercent: number;
  daysElapsed?: number;
  ivShiftPercent?: number;
}) {
  const metrics = computeStrategyMetrics(params.legs, params.spot, params.riskFreeRatePercent);
  const curve = buildPayoffCurve(
    params.legs,
    params.spot,
    params.riskFreeRatePercent,
    params.daysElapsed ?? 0,
    params.ivShiftPercent ?? 0
  );
  return {
    result: { metrics, curve },
    sourceMode: 'local_preview' as const,
    notice: 'Simulação matemática local; regras oficiais de margem e ajuste B3 são delegadas ao backend.',
  };
}

export function runCompoundAndPatrimonyPreview(params: {
  initialCapital: number;
  monthlyContribution: number;
  annualRatePercent: number;
  months: number;
  annualDividendYieldPercent: number;
}) {
  const monthlyRate = Math.pow(1 + params.annualRatePercent / 100, 1 / 12) - 1;
  let balance = params.initialCapital;
  let totalContributed = params.initialCapital;
  const series: Array<{ month: number; label: string; balance: number; contributed: number; estimatedMonthlyDividend: number }> = [];

  for (let m = 1; m <= params.months; m++) {
    balance = balance * (1 + monthlyRate) + params.monthlyContribution;
    totalContributed += params.monthlyContribution;
    if (m === 1 || m % 3 === 0 || m === params.months) {
      series.push({
        month: m,
        label: `Mês ${m}`,
        balance: Number(balance.toFixed(2)),
        contributed: Number(totalContributed.toFixed(2)),
        estimatedMonthlyDividend: Number(((balance * (params.annualDividendYieldPercent / 100)) / 12).toFixed(2)),
      });
    }
  }

  return {
    result: {
      finalBalance: Number(balance.toFixed(2)),
      totalContributed: Number(totalContributed.toFixed(2)),
      totalInterestGain: Number((balance - totalContributed).toFixed(2)),
      projectedMonthlyDividend: Number(((balance * (params.annualDividendYieldPercent / 100)) / 12).toFixed(2)),
      series,
    },
    sourceMode: 'local_preview' as const,
    notice: 'Projeção composta para estudo financeiro. Índices reais e tributação oficial dependem do backend.',
  };
}
