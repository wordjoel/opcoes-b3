import { CandleBar } from '../types/domain';

export interface IndicatorPoint {
  time: string | number;
  value: number;
}

export interface BollingerPoint {
  time: string | number;
  upper: number;
  middle: number;
  lower: number;
}

export interface MACDPoint {
  time: string | number;
  macd: number;
  signal: number;
  histogram: number;
}

export function calculateSMA(candles: CandleBar[], period: number): IndicatorPoint[] {
  const result: IndicatorPoint[] = [];
  for (let i = period - 1; i < candles.length; i++) {
    let sum = 0;
    for (let j = 0; j < period; j++) {
      sum += candles[i - j].close;
    }
    result.push({
      time: candles[i].time,
      value: Number((sum / period).toFixed(2)),
    });
  }
  return result;
}

export function calculateEMA(candles: CandleBar[], period: number): IndicatorPoint[] {
  if (candles.length < period) return [];
  const k = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += candles[i].close;
  }
  let ema = sum / period;
  const result: IndicatorPoint[] = [{ time: candles[period - 1].time, value: Number(ema.toFixed(2)) }];

  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k);
    result.push({
      time: candles[i].time,
      value: Number(ema.toFixed(2)),
    });
  }
  return result;
}

export function calculateBollingerBands(
  candles: CandleBar[],
  period = 20,
  stdDevMultiplier = 2
): BollingerPoint[] {
  const result: BollingerPoint[] = [];
  for (let i = period - 1; i < candles.length; i++) {
    const slice = candles.slice(i - period + 1, i + 1);
    const mean = slice.reduce((acc, c) => acc + c.close, 0) / period;
    const variance =
      slice.reduce((acc, c) => acc + Math.pow(c.close - mean, 2), 0) / period;
    const std = Math.sqrt(variance);
    result.push({
      time: candles[i].time,
      upper: Number((mean + stdDevMultiplier * std).toFixed(2)),
      middle: Number(mean.toFixed(2)),
      lower: Number((mean - stdDevMultiplier * std).toFixed(2)),
    });
  }
  return result;
}

export function calculateRSI(candles: CandleBar[], period = 14): IndicatorPoint[] {
  if (candles.length <= period) return [];
  const result: IndicatorPoint[] = [];
  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;
  result.push({
    time: candles[period].time,
    value: Number((avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)).toFixed(2)),
  });

  for (let i = period + 1; i < candles.length; i++) {
    const diff = candles[i].close - candles[i - 1].close;
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    result.push({
      time: candles[i].time,
      value: Number((avgLoss === 0 ? 100 : 100 - 100 / (1 + avgGain / avgLoss)).toFixed(2)),
    });
  }

  return result;
}

export function calculateMACD(
  candles: CandleBar[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): MACDPoint[] {
  const emaFast = calculateEMA(candles, fastPeriod);
  const emaSlow = calculateEMA(candles, slowPeriod);
  if (!emaFast.length || !emaSlow.length) return [];

  const fastMap = new Map(emaFast.map((p) => [p.time, p.value]));
  const macdLine: IndicatorPoint[] = [];

  for (const slowPt of emaSlow) {
    const fastVal = fastMap.get(slowPt.time);
    if (fastVal !== undefined) {
      macdLine.push({
        time: slowPt.time,
        value: Number((fastVal - slowPt.value).toFixed(3)),
      });
    }
  }

  if (macdLine.length < signalPeriod) return [];

  const k = 2 / (signalPeriod + 1);
  let signal =
    macdLine.slice(0, signalPeriod).reduce((acc, p) => acc + p.value, 0) /
    signalPeriod;

  const result: MACDPoint[] = [
    {
      time: macdLine[signalPeriod - 1].time,
      macd: macdLine[signalPeriod - 1].value,
      signal: Number(signal.toFixed(3)),
      histogram: Number((macdLine[signalPeriod - 1].value - signal).toFixed(3)),
    },
  ];

  for (let i = signalPeriod; i < macdLine.length; i++) {
    signal = macdLine[i].value * k + signal * (1 - k);
    result.push({
      time: macdLine[i].time,
      macd: macdLine[i].value,
      signal: Number(signal.toFixed(3)),
      histogram: Number((macdLine[i].value - signal).toFixed(3)),
    });
  }

  return result;
}
