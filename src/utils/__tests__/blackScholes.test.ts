import { describe, expect, it } from 'vitest';
import {
  buildPayoffCurve,
  calculateBlackScholes,
  calculateLegExpirationPnl,
  computeStrategyMetrics,
} from '../blackScholes';
import type { StrategyLeg } from '../../types/strategy';

const approx = (actual: number, expected: number, tol = 0.05) =>
  expect(Math.abs(actual - expected)).toBeLessThan(tol);

describe('calculateBlackScholes', () => {
  it('precifica uma CALL europeia ATM conhecida (S=K=100, 1 ano, vol 20%, r=0)', () => {
    const r = calculateBlackScholes(100, 100, 365, 20, 0, 'CALL');
    approx(r.price, 7.9656, 0.02);
  });

  it('satisfaz a paridade put-call: C - P = S - K*exp(-rT)', () => {
    const S = 100;
    const K = 105;
    const T = 0.5;
    const vol = 25;
    const rate = 11.75;
    const call = calculateBlackScholes(S, K, T * 365, vol, rate, 'CALL');
    const put = calculateBlackScholes(S, K, T * 365, vol, rate, 'PUT');
    const parity = S - K * Math.exp(-(rate / 100) * T);
    approx(call.price - put.price, parity, 0.02);
  });

  it('entrega deltas com sinais coerentes e gamas positivas', () => {
    const call = calculateBlackScholes(100, 100, 30, 30, 12, 'CALL');
    const put = calculateBlackScholes(100, 100, 30, 30, 12, 'PUT');
    expect(call.delta).toBeGreaterThan(0);
    expect(call.delta).toBeLessThan(1);
    expect(put.delta).toBeLessThan(0);
    expect(put.delta).toBeGreaterThan(-1);
    expect(call.gamma).toBeGreaterThan(0);
    expect(put.gamma).toBeGreaterThan(0);
  });

  it('nunca retorna preço negativo no vencimento próximo', () => {
    const deepOtm = calculateBlackScholes(50, 200, 1, 80, 12, 'CALL');
    expect(deepOtm.price).toBeGreaterThanOrEqual(0);
  });
});

describe('calculateLegExpirationPnl', () => {
  const base: StrategyLeg = {
    id: 'l1',
    optionTicker: 'PETR4G1',
    side: 'COMPRA',
    type: 'CALL',
    strike: 90,
    premium: 12,
    quantity: 100,
    daysToExpiration: 30,
    impliedVolatility: 30,
  };

  it('CALL comprada: lucro = (intrínseco - prêmio) * qtd', () => {
    approx(calculateLegExpirationPnl(base, 120), (120 - 90 - 12) * 100, 0.01);
  });

  it('CALL comprada: perda limitada ao prêmio abaixo do strike', () => {
    approx(calculateLegExpirationPnl(base, 80), -12 * 100, 0.01);
  });
});

describe('computeStrategyMetrics (trava de alta 90/100)', () => {
  const legs: StrategyLeg[] = [
    {
      id: 'c90',
      optionTicker: 'A90',
      side: 'COMPRA',
      type: 'CALL',
      strike: 90,
      premium: 12,
      quantity: 100,
      daysToExpiration: 30,
      impliedVolatility: 30,
    },
    {
      id: 'c100',
      optionTicker: 'A100',
      side: 'VENDA',
      type: 'CALL',
      strike: 100,
      premium: 5,
      quantity: 100,
      daysToExpiration: 30,
      impliedVolatility: 28,
    },
  ];

  it('calcula débito líquido, perdas/ganhos limitados e break-even entre strikes', () => {
    const m = computeStrategyMetrics(legs, 95);
    approx(m.netPremiumTotal, -700, 0.5);
    expect(m.maxLoss).not.toBe('Ilimitada');
    expect(m.maxGain).not.toBe('Ilimitado');
    approx(m.maxLoss as number, -700, 1);
    approx(m.maxGain as number, 300, 1);
    expect(m.breakEvens.length).toBe(1);
    approx(m.breakEvens[0], 97, 0.5);
  });

  it('retorna métricas zeradas para estratégia vazia', () => {
    const m = computeStrategyMetrics([], 100);
    expect(m.netPremiumTotal).toBe(0);
    expect(m.breakEvens).toEqual([]);
    expect(m.potentialRoiPercent).toBeNull();
  });
});

describe('buildPayoffCurve', () => {
  it('gera 65 pontos e curva vazia para pernas ausentes', () => {
    const legs: StrategyLeg[] = [
      {
        id: 'c',
        optionTicker: 'X',
        side: 'COMPRA',
        type: 'CALL',
        strike: 100,
        premium: 10,
        quantity: 100,
        daysToExpiration: 30,
        impliedVolatility: 30,
      },
    ];
    const curve = buildPayoffCurve(legs, 100);
    expect(curve).toHaveLength(65);
    expect(buildPayoffCurve([], 100)).toEqual([]);
  });
});