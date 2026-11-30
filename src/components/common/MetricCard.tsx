import React from 'react';

interface MetricCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'warning' | 'neutral' | 'info';
  subtext?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  delta,
  deltaTone = 'neutral',
  subtext,
  onClick,
}) => {
  const toneColor =
    deltaTone === 'positive'
      ? 'text-emerald-600 dark:text-emerald-400'
      : deltaTone === 'negative'
      ? 'text-rose-600 dark:text-rose-400'
      : deltaTone === 'warning'
      ? 'text-amber-600 dark:text-amber-400'
      : deltaTone === 'info'
      ? 'text-blue-600 dark:text-blue-400'
      : 'text-slate-500 dark:text-slate-400';

  const Container = onClick ? 'button' : 'div';

  return (
    <Container
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`text-left w-full rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-4 ${
        onClick
          ? 'hover:border-blue-400/80 dark:hover:border-blue-500/45 cursor-pointer'
          : 'hover:border-slate-300 dark:hover:border-white/[0.16]'
      }`}
    >
      <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{label}</div>
      <div className="mt-2 flex items-baseline justify-between gap-2">
        <span className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white font-mono tabular-nums">
          {value}
        </span>
        {delta && (
          <span className={`text-xs font-semibold font-mono tabular-nums whitespace-nowrap ${toneColor}`}>
            {delta}
          </span>
        )}
      </div>
      {subtext && (
        <div className="mt-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 truncate">{subtext}</div>
      )}
    </Container>
  );
};
