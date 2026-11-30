import React from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';

interface DemoDataBannerProps {
  scopeLabel?: string;
  compact?: boolean;
}

export const DemoDataBanner: React.FC<DemoDataBannerProps> = ({
  scopeLabel = 'Dados demonstrativos para validação de interface e simulação matemática',
  compact = false,
}) => {
  return (
    <div
      role="note"
      className={`flex items-start justify-between gap-3 rounded-lg border border-amber-300/80 dark:border-amber-500/25 bg-amber-50/85 dark:bg-amber-500/[0.08] backdrop-blur-md ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-sm'
      } text-amber-900 dark:text-amber-200/90`}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold text-amber-950 dark:text-amber-300">Ambiente Demonstrativo</span>
          <span className="mx-1.5 text-amber-500 dark:text-amber-500/70" aria-hidden="true">·</span>
          <span>{scopeLabel}. Não representa cotações em tempo real da B3 nem recomendação de investimento.</span>
        </p>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 shrink-0 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
        <span>Somente Análise</span>
      </div>
    </div>
  );
};
