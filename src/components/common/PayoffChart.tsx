import React from 'react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { PayoffDataPoint } from '../../types/strategy';
import { formatBRL } from '../../utils/formatters';

interface PayoffChartProps {
  data: PayoffDataPoint[];
  referenceSpot: number;
  breakEvens?: number[];
  height?: number;
  showCurrentCurve?: boolean;
}

export const PayoffChart: React.FC<PayoffChartProps> = ({
  data,
  referenceSpot,
  breakEvens = [],
  height = 280,
  showCurrentCurve = true,
}) => {
  const { isDark } = useTheme();

  if (!data || data.length === 0) {
    return (
      <div
        style={{ height }}
        className="flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] text-xs text-slate-500"
      >
        Adicione ao menos uma perna válida para visualizar a curva de payoff.
      </div>
    );
  }

  const maxAbs = Math.max(
    ...data.map((d) => Math.max(Math.abs(d.expirationPnl), Math.abs(d.currentPnl))),
    10
  );
  const offset = (() => {
    const maxVal = Math.max(...data.map((d) => d.expirationPnl));
    const minVal = Math.min(...data.map((d) => d.expirationPnl));
    if (maxVal <= 0) return 0;
    if (minVal >= 0) return 1;
    return maxVal / (maxVal - minVal);
  })();

  const gradientId = `payoffSplit-${Math.round(referenceSpot * 100)}-${data.length}`;
  const gridColor = isDark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.08)';
  const axisTickColor = isDark ? '#94A3B8' : '#475569';
  const tooltipBg = isDark ? '#0F172A' : '#FFFFFF';
  const tooltipBorder = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.12)';
  const tooltipText = isDark ? '#F8FAFC' : '#0F172A';

  return (
    <div style={{ width: '100%', height }} className="select-none">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 12, right: 16, left: 4, bottom: 4 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset={0} stopColor="#10B981" stopOpacity={isDark ? 0.32 : 0.25} />
              <stop offset={offset} stopColor="#10B981" stopOpacity={0.05} />
              <stop offset={offset} stopColor="#EF4444" stopOpacity={0.05} />
              <stop offset={1} stopColor="#EF4444" stopOpacity={isDark ? 0.32 : 0.25} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />
          <XAxis
            dataKey="spotPrice"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(v) => `R$ ${Number(v).toFixed(0)}`}
            stroke="#64748B"
            tick={{ fontSize: 11, fill: axisTickColor }}
          />
          <YAxis
            domain={[-maxAbs * 1.15, maxAbs * 1.15]}
            tickFormatter={(v) => formatBRL(Number(v), 0)}
            stroke="#64748B"
            tick={{ fontSize: 11, fill: axisTickColor }}
            width={78}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: tooltipBg,
              border: `1px solid ${tooltipBorder}`,
              borderRadius: '8px',
              fontSize: '12px',
              color: tooltipText,
            }}
            labelFormatter={(label) => `Ativo no Vencimento: ${formatBRL(Number(label))}`}
            formatter={(value: unknown, name: unknown) => {
              const label = name === 'expirationPnl' ? 'Payoff Vencimento' : 'Curva Teórica T+0';
              return [formatBRL(Number(value)), label];
            }}
          />
          <ReferenceLine y={0} stroke="#64748B" strokeWidth={1} />
          <ReferenceLine
            x={referenceSpot}
            stroke="#3B82F6"
            strokeDasharray="4 4"
            label={{
              value: `Spot ${formatBRL(referenceSpot)}`,
              position: 'top',
              fill: isDark ? '#60A5FA' : '#2563EB',
              fontSize: 10,
            }}
          />
          {breakEvens.map((be) => (
            <ReferenceLine
              key={be}
              x={be}
              stroke="#D97706"
              strokeDasharray="2 3"
              label={{
                value: `BE ${be.toFixed(2)}`,
                position: 'insideTopRight',
                fill: isDark ? '#FBBF24' : '#B45309',
                fontSize: 10,
              }}
            />
          ))}
          <Area
            type="linear"
            dataKey="expirationPnl"
            stroke="#10B981"
            strokeWidth={2}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
          />
          {showCurrentCurve && (
            <Line
              type="monotone"
              dataKey="currentPnl"
              stroke={isDark ? '#60A5FA' : '#2563EB'}
              strokeWidth={1.75}
              strokeDasharray="4 3"
              dot={false}
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
