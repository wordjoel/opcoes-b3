import { describe, expect, it } from 'vitest';
import { calculateStrategyPayoff } from '../optionsMath';
import type { OptionLeg } from '../../types/domain';

const bullCall: OptionLeg[] = [
  {
    id: 'a',
    optionCode: 'PETR4A90',
    type: 'CALL',
    side: 'COMPRA',
    strike: 90,
    premium: 12,
    expiration: '2026-12-31',
    contractUnit: 100,
  },
  {
    id: 'b',
    optionCode: 'PETR4B100',
    type: 'CALL',
    side: 'VENDA',
    strike: 100,
    premium: 5,
    expiration: '2026-12-31',
    contractUnit: 100,
  },
];

describe('calculateStrategyPayoff', () => {
  it('trava de alta: débito líquido, ganho/perda limitados e break-even correto', () => {
    const r = calculateStrategyPayoff(bullCall, 95, 1);
    expect(r.netPremiumTotal).toBe(-700);
    expect(r.maxLoss).toBe(-700);
    expect(r.maxGain).toBe(300);
    expect(r.breakEvens).toHaveLength(1);
    expect(Math.abs(r.breakEvens[0] - 97)).toBeLessThan(0.5);
    expect(r.points).toHaveLength(121);
    expect(r.totalContractsPerLeg).toBe(100);
  });

  it('respeita multiplicador de lotes', () => {
    const r = calculateStrategyPayoff(bullCall, 95, 2);
    expect(r.netPremiumTotal).toBe(-1400);
    expect(r.maxGain).toBe(600);
    expect(r.totalContractsPerLeg).toBe(200);
  });

  it('retorna estado indisponível para entrada inválida', () => {
    const r = calculateStrategyPayoff([], 0, 1);
    expect(r.points).toEqual([]);
    expect(r.riskRewardLabel).toBe('Indisponível');
  });
});