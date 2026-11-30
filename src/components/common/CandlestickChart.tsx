import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { CandlePoint } from '../../types/market';
import { formatBRL, formatCompactCurrency, formatDateBR, formatPercent } from '../../utils/formatters';

interface CandlestickChartProps {
  candles: CandlePoint[];
  ticker: string;
  height?: number;
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  candles,
  ticker,
  height = 310,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const { isDark } = useTheme();

  if (!candles || candles.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] text-xs text-slate-500"
      >
        Sem série histórica disponível para {ticker}.
      </div>
    );
  }

  const width = 760;
  const padTop = 20;
  const padRight = 56;
  const padBottom = 28;
  const padLeft = 12;
  const priceZoneHeight = 185;
  const volZoneTop = padTop + priceZoneHeight + 16;
  const volZoneHeight = 52;
  const totalHeight = volZoneTop + volZoneHeight + padBottom;

  const minPrice = Math.min(...candles.map((c) => c.low)) * 0.992;
  const maxPrice = Math.max(...candles.map((c) => c.high)) * 1.008;
  const priceSpan = Math.max(0.01, maxPrice - minPrice);

  const maxVol = Math.max(...candles.map((c) => c.volume), 1);

  const plotWidth = width - padLeft - padRight;
  const stepX = plotWidth / candles.length;
  const candleWidth = Math.max(5, Math.min(14, stepX * 0.62));

  const yPrice = (price: number) =>
    padTop + ((maxPrice - price) / priceSpan) * priceZoneHeight;

  const yVol = (vol: number) =>
    volZoneTop + volZoneHeight - (vol / maxVol) * volZoneHeight;

  const activeCandle = hoverIdx !== null ? candles[hoverIdx] : candles[candles.length - 1];
  const dayVar = ((activeCandle.close - activeCandle.open) / activeCandle.open) * 100;

  const priceTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => minPrice + t * priceSpan);
  const gridStroke = isDark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.08)';
  const labelFill = isDark ? '#94A3B8' : '#475569';

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-semibold text-slate-900 dark:text-slate-100">{ticker}</span>
          <span className="text-slate-500 dark:text-slate-400">{formatDateBR(activeCandle.date)}</span>
          <span>A: {formatBRL(activeCandle.open)}</span>
          <span>Máx: {formatBRL(activeCandle.high)}</span>
          <span>Mín: {formatBRL(activeCandle.low)}</span>
          <span>F: {formatBRL(activeCandle.close)}</span>
          <span className={dayVar >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
            {formatPercent(dayVar)}
          </span>
        </div>
        <div className="flex items-center gap-4 text-slate-500 dark:text-slate-400">
          <span>Vol: {formatCompactCurrency(activeCandle.volume)}</span>
          <span className="text-blue-600 dark:text-blue-400">IV: {activeCandle.impliedVolatility.toFixed(1)}%</span>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-2">
        <svg
          viewBox={`0 0 ${width} ${totalHeight}`}
          className="w-full h-auto block select-none"
          role="img"
          aria-label={`Gráfico de candles demonstrativo de ${ticker}`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {priceTicks.map((tick, idx) => {
            const y = yPrice(tick);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke={gridStroke}
                  strokeDasharray="3 3"
                />
                <text
                  x={width - padRight + 6}
                  y={y + 3}
                  fill={labelFill}
                  fontSize="10"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          <line
            x1={padLeft}
            x2={width - padRight}
            y1={volZoneTop - 8}
            y2={volZoneTop - 8}
            stroke={gridStroke}
          />

          {candles.map((c, idx) => {
            const cx = padLeft + idx * stepX + stepX / 2;
            const bullish = c.close >= c.open;
            const color = bullish ? '#10B981' : '#EF4444';
            const bodyTop = yPrice(Math.max(c.open, c.close));
            const bodyBottom = yPrice(Math.min(c.open, c.close));
            const bodyHeight = Math.max(1.5, bodyBottom - bodyTop);
            const highY = yPrice(c.high);
            const lowY = yPrice(c.low);
            const volY = yVol(c.volume);
            const volH = volZoneTop + volZoneHeight - volY;
            const isHovered = hoverIdx === idx;

            return (
              <g
                key={c.date}
                onMouseEnter={() => setHoverIdx(idx)}
                className="cursor-crosshair"
              >
                {isHovered && (
                  <rect
                    x={cx - stepX / 2}
                    y={padTop}
                    width={stepX}
                    height={volZoneTop + volZoneHeight - padTop}
                    fill="rgba(59,130,246,0.10)"
                  />
                )}
                <line x1={cx} x2={cx} y1={highY} y2={lowY} stroke={color} strokeWidth={1.3} />
                <rect
                  x={cx - candleWidth / 2}
                  y={bodyTop}
                  width={candleWidth}
                  height={bodyHeight}
                  fill={color}
                  rx={1}
                />
                <rect
                  x={cx - candleWidth / 2}
                  y={volY}
                  width={candleWidth}
                  height={Math.max(1, volH)}
                  fill={bullish ? 'rgba(16,185,129,0.45)' : 'rgba(239,68,68,0.45)'}
                  rx={1}
                />
                {idx % 6 === 0 && (
                  <text
                    x={cx}
                    y={totalHeight - 8}
                    textAnchor="middle"
                    fill={labelFill}
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {c.date.slice(5)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
