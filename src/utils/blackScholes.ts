import { OptionType } from '../types/market';
import { PayoffDataPoint, StrategyLeg, StrategySimulationMetrics } from '../types/strategy';

function normCdf(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;

  const sign = x < 0 ? -1 : 1;
  const absX = Math.abs(x) / Math.sqrt(2);
  const t = 1 / (1 + p * absX);
  const y =
    1 -
    (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) *
      Math.exp(-absX * absX);
  return 0.5 * (1 + sign * y);
}

function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

export interface BlackScholesResult {
  price: number;
  delta: number;
  gamma: number;
  theta: number; // per calendar day
  vega: number; // per 1% IV change
  rho: number; // per 1% rate change
}

/**
 * Pure mathematical Black-Scholes-Merton calculator for European-equivalent simulation.
 * Note: American options on B3 (calls with dividends / puts) may present early exercise premium not captured by BSM.
 */
export function calculateBlackScholes(
  spot: number,
  strike: number,
  daysToExpiration: number,
  annualVolatilityPercent: number,
  riskFreeRatePercent: number,
  type: OptionType
): BlackScholesResult {
  const S = Math.max(0.01, spot);
  const K = Math.max(0.01, strike);
  const T = Math.max(1 / 365, daysToExpiration / 365);
  const sigma = Math.max(0.01, annualVolatilityPercent / 100);
  const r = riskFreeRatePercent / 100;

  const sqrtT = Math.sqrt(T);
  const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * sqrtT);
  const d2 = d1 - sigma * sqrtT;

  const expRT = Math.exp(-r * T);
  const pdfD1 = normPdf(d1);

  if (type === 'CALL') {
    const cdfD1 = normCdf(d1);
    const cdfD2 = normCdf(d2);
    const price = Math.max(0, S * cdfD1 - K * expRT * cdfD2);
    const delta = cdfD1;
    const gamma = pdfD1 / (S * sigma * sqrtT);
    const theta = (-(S * pdfD1 * sigma) / (2 * sqrtT) - r * K * expRT * cdfD2) / 365;
    const vega = (S * pdfD1 * sqrtT) / 100;
    const rho = (K * T * expRT * cdfD2) / 100;
    return { price, delta, gamma, theta, vega, rho };
  } else {
    const cdfNegD1 = normCdf(-d1);
    const cdfNegD2 = normCdf(-d2);
    const price = Math.max(0, K * expRT * cdfNegD2 - S * cdfNegD1);
    const delta = cdfNegD1 * -1;
    const gamma = pdfD1 / (S * sigma * sqrtT);
    const theta = (-(S * pdfD1 * sigma) / (2 * sqrtT) + r * K * expRT * cdfNegD2) / 365;
    const vega = (S * pdfD1 * sqrtT) / 100;
    const rho = (-K * T * expRT * cdfNegD2) / 100;
    return { price, delta, gamma, theta, vega, rho };
  }
}

export function calculateLegExpirationPnl(leg: StrategyLeg, terminalSpot: number): number {
  const dir = leg.side === 'COMPRA' ? 1 : -1;
  if (leg.type === 'ATIVO') {
    return dir * (terminalSpot - leg.premium) * leg.quantity;
  }
  const intrinsic =
    leg.type === 'CALL'
      ? Math.max(0, terminalSpot - leg.strike)
      : Math.max(0, leg.strike - terminalSpot);
  return dir * (intrinsic - leg.premium) * leg.quantity;
}

export function calculateLegTheoreticalPnl(
  leg: StrategyLeg,
  spot: number,
  daysElapsed: number,
  ivShiftPercent: number,
  riskFreeRatePercent: number
): number {
  const dir = leg.side === 'COMPRA' ? 1 : -1;
  if (leg.type === 'ATIVO') {
    return dir * (spot - leg.premium) * leg.quantity;
  }
  const remainingDays = Math.max(0, leg.daysToExpiration - daysElapsed);
  if (remainingDays === 0) {
    return calculateLegExpirationPnl(leg, spot);
  }
  const adjustedVol = Math.max(5, leg.impliedVolatility + ivShiftPercent);
  const bs = calculateBlackScholes(
    spot,
    leg.strike,
    remainingDays,
    adjustedVol,
    riskFreeRatePercent,
    leg.type
  );
  return dir * (bs.price - leg.premium) * leg.quantity;
}

export function buildPayoffCurve(
  legs: StrategyLeg[],
  referenceSpot: number,
  riskFreeRatePercent = 11.75,
  daysElapsed = 0,
  ivShiftPercent = 0
): PayoffDataPoint[] {
  if (legs.length === 0 || referenceSpot <= 0) return [];

  const minSpot = Math.max(0.5, referenceSpot * 0.72);
  const maxSpot = referenceSpot * 1.28;
  const steps = 64;
  const stepSize = (maxSpot - minSpot) / steps;

  const points: PayoffDataPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const spotPrice = Number((minSpot + i * stepSize).toFixed(2));
    let expirationPnl = 0;
    let currentPnl = 0;

    for (const leg of legs) {
      expirationPnl += calculateLegExpirationPnl(leg, spotPrice);
      currentPnl += calculateLegTheoreticalPnl(
        leg,
        spotPrice,
        daysElapsed,
        ivShiftPercent,
        riskFreeRatePercent
      );
    }

    points.push({
      spotPrice,
      expirationPnl: Number(expirationPnl.toFixed(2)),
      currentPnl: Number(currentPnl.toFixed(2)),
    });
  }

  return points;
}

export function computeStrategyMetrics(
  legs: StrategyLeg[],
  referenceSpot: number,
  riskFreeRatePercent = 11.75
): StrategySimulationMetrics {
  if (legs.length === 0) {
    return {
      netPremiumTotal: 0,
      maxGain: 0,
      maxLoss: 0,
      breakEvens: [],
      potentialRoiPercent: null,
      capitalRequired: 0,
      portfolioDelta: 0,
      portfolioGamma: 0,
      portfolioTheta: 0,
      portfolioVega: 0,
      portfolioRho: 0,
    };
  }

  let netPremiumTotal = 0;
  let portfolioDelta = 0;
  let portfolioGamma = 0;
  let portfolioTheta = 0;
  let portfolioVega = 0;
  let portfolioRho = 0;

  let netCallQty = 0;
  let netPutQty = 0;
  let netStockQty = 0;

  for (const leg of legs) {
    const dir = leg.side === 'COMPRA' ? 1 : -1;
    // Credit is positive, debit is negative for options
    if (leg.type === 'ATIVO') {
      netPremiumTotal -= dir * leg.premium * leg.quantity;
      portfolioDelta += dir * leg.quantity;
      netStockQty += dir * leg.quantity;
    } else {
      netPremiumTotal += -dir * leg.premium * leg.quantity;
      const bs = calculateBlackScholes(
        referenceSpot,
        leg.strike,
        leg.daysToExpiration,
        leg.impliedVolatility,
        riskFreeRatePercent,
        leg.type
      );
      portfolioDelta += dir * bs.delta * leg.quantity;
      portfolioGamma += dir * bs.gamma * leg.quantity;
      portfolioTheta += dir * bs.theta * leg.quantity;
      portfolioVega += dir * bs.vega * leg.quantity;
      portfolioRho += dir * bs.rho * leg.quantity;

      if (leg.type === 'CALL') netCallQty += dir * leg.quantity;
      if (leg.type === 'PUT') netPutQty += dir * leg.quantity;
    }
  }

  // Evaluate across wide spot grid for numerical extrema and break-even intersections
  const lowSpot = 0.01;
  const highSpot = referenceSpot * 3.5;
  const gridSteps = 500;
  const dx = (highSpot - lowSpot) / gridSteps;

  let sampledMax = -Infinity;
  let sampledMin = Infinity;
  const breakEvens: number[] = [];

  let prevPnl: number | null = null;
  let prevSpot = lowSpot;

  for (let i = 0; i <= gridSteps; i++) {
    const s = lowSpot + i * dx;
    let pnl = 0;
    for (const leg of legs) {
      pnl += calculateLegExpirationPnl(leg, s);
    }
    if (pnl > sampledMax) sampledMax = pnl;
    if (pnl < sampledMin) sampledMin = pnl;

    if (prevPnl !== null && ((prevPnl < 0 && pnl >= 0) || (prevPnl > 0 && pnl <= 0))) {
      const ratio = Math.abs(prevPnl) / (Math.abs(prevPnl) + Math.abs(pnl));
      const be = prevSpot + ratio * (s - prevSpot);
      if (be >= referenceSpot * 0.4 && be <= referenceSpot * 2.0) {
        breakEvens.push(Number(be.toFixed(2)));
      }
    }
    prevPnl = pnl;
    prevSpot = s;
  }

  const unlimitedUpsideGain = netCallQty + netStockQty > 0;
  const unlimitedUpsideLoss = netCallQty + netStockQty < 0;

  const maxGain: number | 'Ilimitado' = unlimitedUpsideGain ? 'Ilimitado' : Number(sampledMax.toFixed(2));
  const maxLoss: number | 'Ilimitada' = unlimitedUpsideLoss ? 'Ilimitada' : Number(sampledMin.toFixed(2));

  const capitalRequired =
    maxLoss !== 'Ilimitada' && maxLoss < 0
      ? Math.abs(maxLoss)
      : Math.max(Math.abs(netPremiumTotal), referenceSpot * 100 * 0.2);

  const potentialRoiPercent =
    maxGain !== 'Ilimitado' && capitalRequired > 0
      ? Number(((maxGain / capitalRequired) * 100).toFixed(2))
      : null;

  return {
    netPremiumTotal: Number(netPremiumTotal.toFixed(2)),
    maxGain,
    maxLoss,
    breakEvens,
    potentialRoiPercent,
    capitalRequired: Number(capitalRequired.toFixed(2)),
    portfolioDelta: Number(portfolioDelta.toFixed(2)),
    portfolioGamma: Number(portfolioGamma.toFixed(4)),
    portfolioTheta: Number(portfolioTheta.toFixed(2)),
    portfolioVega: Number(portfolioVega.toFixed(2)),
    portfolioRho: Number(portfolioRho.toFixed(2)),
  };
}
