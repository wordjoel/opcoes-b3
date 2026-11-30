import { describe, expect, it } from 'vitest';
import {
  formatBRL,
  formatCompactCurrency,
  formatDateBR,
  formatNumber,
  formatPercent,
} from '../formatters';

describe('formatters', () => {
  it('formata moeda BRL com separador pt-BR', () => {
    expect(formatBRL(1234.5)).toBe('R$\u00a01.234,50');
    expect(formatBRL(1234.5, 0)).toBe('R$\u00a01.235');
  });

  it('formata percentual com sinal opcional', () => {
    expect(formatPercent(5, true, 1)).toBe('+5,0%');
    expect(formatPercent(-3.2)).toBe('-3,20%');
    expect(formatPercent(2.5, false, 2)).toBe('2,50%');
  });

  it('resume valores grandes', () => {
    expect(formatCompactCurrency(1_500_000)).toBe('R$ 1,5 mi');
    expect(formatCompactCurrency(2_000_000_000)).toBe('R$ 2 bi');
    expect(formatCompactCurrency(1_500)).toBe('R$ 1,5 mil');
  });

  it('formata datas ISO para dd/mm/aaaa', () => {
    expect(formatDateBR('2026-11-30')).toBe('30/11/2026');
    expect(formatDateBR('')).toBe('-');
  });

  it('lida com valores não finitos sem quebrar', () => {
    expect(formatBRL(Number.NaN)).toBe('R$ 0,00');
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe('0');
    expect(formatPercent(Number.NaN)).toBe('0,00%');
  });
});