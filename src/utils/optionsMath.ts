import { OptionLeg } from '../types/domain';

export interface PayoffPoint {
  spot: number;
  pnl: number;
}

export interface StrategyCalculationResult {
  points: PayoffPoint[];
  netPremiumTotal: number; // + credit, - debit
  maxGain: number | null; // null = ilimitado
  maxLoss: number | null; // null = ilimitada
  breakEvens: number[];
  riskRewardLabel: string;
  totalContractsPerLeg: number;
}

/**
 * Calcula o payoff no vencimento para qualquer combinação de pernas (CALL, PUT, ACAO).
 * @param legs Pernas da estratégia
 * @param currentSpot Preço atual do ativo-objeto
 * @param lotMultiplier Quantidade de lotes (padrão = 1 lote = 100 unidades por perna)
 */
export function calculateStrategyPayoff(
  legs: OptionLeg[],
  currentSpot: number,
  lotMultiplier = 1
): StrategyCalculationResult {
  if (!legs.length || currentSpot <= 0) {
    return {
      points: [],
      netPremiumTotal: 0,
      maxGain: 0,
      maxLoss: 0,
      breakEvens: [],
      riskRewardLabel: 'Indisponível',
      totalContractsPerLeg: 100 * lotMultiplier,
    };
  }

  const strikes = legs.map((l) => l.strike).filter((s) => s > 0);
  const minReference = Math.min(currentSpot, ...(strikes.length ? strikes : [currentSpot]));
  const maxReference = Math.max(currentSpot, ...(strikes.length ? strikes : [currentSpot]));

  const lowBound = Math.max(0.5, Number((minReference * 0.72).toFixed(2)));
  const highBound = Number((maxReference * 1.28).toFixed(2));
  const steps = 120;
  const stepSize = (highBound - lowBound) / steps;

  let netPremiumTotal = 0;
  for (const leg of legs) {
    const qty = (leg.contractUnit || 100) * lotMultiplier;
    const cashFlow = leg.side === 'VENDA' ? leg.premium * qty : -leg.premium * qty;
    netPremiumTotal += cashFlow;
  }

  const evalPayoffAt = (spot: number): number => {
    let total = 0;
    for (const leg of legs) {
      const qty = (leg.contractUnit || 100) * lotMultiplier;
      const sign = leg.side === 'COMPRA' ? 1 : -1;
      if (leg.type === 'CALL') {
        const intrinsic = Math.max(0, spot - leg.strike);
        total += sign * (intrinsic - leg.premium) * qty;
      } else if (leg.type === 'PUT') {
        const intrinsic = Math.max(0, leg.strike - spot);
        total += sign * (intrinsic - leg.premium) * qty;
      } else {
        // ACAO
        total += sign * (spot - leg.strike) * qty;
      }
    }
    return Number(total.toFixed(2));
  };

  const points: PayoffPoint[] = [];
  for (let i = 0; i <= steps; i++) {
    const s = Number((lowBound + i * stepSize).toFixed(2));
    points.push({ spot: s, pnl: evalPayoffAt(s) });
  }

  // Detect break-evens via sign change interpolation
  const breakEvens: number[] = [];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if ((prev.pnl < 0 && curr.pnl >= 0) || (prev.pnl > 0 && curr.pnl <= 0)) {
      const ratio = Math.abs(prev.pnl) / (Math.abs(prev.pnl) + Math.abs(curr.pnl) || 1);
      const be = Number((prev.spot + ratio * (curr.spot - prev.spot)).toFixed(2));
      if (!breakEvens.some((b) => Math.abs(b - be) < 0.08)) {
        breakEvens.push(be);
      }
    }
  }

  // Check boundary slopes for unlimited gain/loss
  const veryHighPnl = evalPayoffAt(highBound * 4);
  const lastPnl = points[points.length - 1].pnl;
  const zeroPnl = evalPayoffAt(0.01);
  const firstPnl = points[0].pnl;

  const isUnlimitedGain = veryHighPnl - lastPnl > Math.abs(currentSpot * 50 * lotMultiplier);
  const isUnlimitedLoss = lastPnl - veryHighPnl > Math.abs(currentSpot * 50 * lotMultiplier);

  const pnlValues = points.map((p) => p.pnl).concat([zeroPnl]);
  const computedMax = Math.max(...pnlValues);
  const computedMin = Math.min(...pnlValues);

  const maxGain = isUnlimitedGain ? null : Number(computedMax.toFixed(2));
  const maxLoss = isUnlimitedLoss ? null : Number(Math.min(0, computedMin, firstPnl).toFixed(2));

  let riskRewardLabel = 'Assimétrico';
  if (maxGain !== null && maxLoss !== null && maxLoss < 0) {
    const ratio = Math.abs(maxGain / maxLoss);
    riskRewardLabel = `${ratio.toFixed(2)} : 1`;
  } else if (maxGain === null && maxLoss !== null && maxLoss < 0) {
    riskRewardLabel = 'Ilimitado : 1';
  }

  return {
    points,
    netPremiumTotal: Number(netPremiumTotal.toFixed(2)),
    maxGain,
    maxLoss,
    breakEvens,
    riskRewardLabel,
    totalContractsPerLeg: 100 * lotMultiplier,
  };
}
