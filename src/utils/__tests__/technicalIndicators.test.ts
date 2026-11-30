import { describe, expect, it } from 'vitest';
import {
  calculateBollingerBands,
  calculateEMA,
  calculateMACD,
  calculateRSI,
  calculateSMA,
} from '../technicalIndicators';
import type { CandleBar } from '../../types/domain';

function makeCandles(closes: number[]): CandleBar[] {
  return closes.map((close, i) => ({
    time: `2026-01-${String(i + 1).padStart(2, '0')}`,
    open: close,
    high: close + 1,
    low: close - 1,
    close,
    volume: 1000,
  }));
}

describe('calculateSMA', () => {
  it('média móvel simples de período 3', () => {
    const out = calculateSMA(makeCandles([1, 2, 3, 4, 5]), 3);
    expect(out.map((p) => p.value)).toEqual([2, 3, 4]);
  });
});

describe('calculateEMA', () => {
  it('inicia com a média do período e propaga', () => {
    const out = calculateEMA(makeCandles([1, 2, 3, 4, 5]), 3);
    expect(out).toHaveLength(3);
    expect(out[0].value).toBe(2);
    expect(out[1].value).toBeCloseTo(3, 5);
  });

  it('retorna vazio quando há menos candles que o período', () => {
    expect(calculateEMA(makeCandles([1, 2]), 5)).toEqual([]);
  });
});

describe('calculateRSI', () => {
  it('RSI = 100 em sequência só de altas', () => {
    const closes = Array.from({ length: 16 }, (_, i) => i + 1);
    const out = calculateRSI(makeCandles(closes), 14);
    expect(out).toHaveLength(2);
    expect(out[0].value).toBe(100);
  });

  it('RSI fica entre 0 e 100', () => {
    const closes = [44, 45, 46, 45, 44, 43, 42, 43, 44, 45, 46, 47, 46, 45, 44, 43, 42, 41];
    const out = calculateRSI(makeCandles(closes), 14);
    for (const p of out) {
      expect(p.value).toBeGreaterThanOrEqual(0);
      expect(p.value).toBeLessThanOrEqual(100);
    }
  });
});

describe('calculateBollingerBands', () => {
  it('banda do meio = média e ordem upper > middle > lower', () => {
    const closes = Array.from({ length: 20 }, (_, i) => 100 + (i % 5));
    const out = calculateBollingerBands(makeCandles(closes), 20, 2);
    const last = out[out.length - 1];
    expect(last.upper).toBeGreaterThan(last.middle);
    expect(last.middle).toBeGreaterThan(last.lower);
  });
});

describe('calculateMACD', () => {
  it('gera série com macd, signal e histograma coerentes', () => {
    const closes = Array.from({ length: 60 }, (_, i) => 100 + Math.sin(i / 3) * 5 + i * 0.1);
    const out = calculateMACD(makeCandles(closes), 12, 26, 9);
    expect(out.length).toBeGreaterThan(0);
    for (const p of out) {
      expect(p.histogram).toBeCloseTo(p.macd - p.signal, 2);
    }
  });
});