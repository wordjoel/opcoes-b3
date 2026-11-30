import React from 'react';
import { Loader2, AlertCircle, Inbox, RefreshCw } from 'lucide-react';

interface DataStateViewProps {
  isLoading: boolean;
  error: string | null;
  isEmpty: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onRetry?: () => void;
  children: React.ReactNode;
}

export const DataStateView: React.FC<DataStateViewProps> = ({
  isLoading,
  error,
  isEmpty,
  emptyTitle = 'Nenhum registro encontrado',
  emptyDescription = 'Ajuste os filtros aplicados ou aguarde a sincronização com o backend.',
  emptyActionLabel,
  onEmptyAction,
  onRetry,
  children,
}) => {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-8 flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
        <Loader2 className="w-6 h-6 animate-spin text-blue-600 dark:text-blue-400" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Carregando dados analíticos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-300/80 dark:border-rose-500/25 bg-rose-50/85 dark:bg-rose-500/[0.08] backdrop-blur-md p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-rose-900 dark:text-rose-200">Falha ao carregar dados</h3>
            <p className="text-xs text-rose-800 dark:text-rose-200/80 mt-1 leading-relaxed">{error}</p>
          </div>
        </div>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-300 dark:border-rose-400/30 bg-white dark:bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-200 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Tentar novamente
          </button>
        )}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-10 flex flex-col items-center justify-center text-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-white/[0.06] flex items-center justify-center text-slate-500 dark:text-slate-400">
          <Inbox className="w-5 h-5" aria-hidden="true" />
        </div>
        <div className="max-w-md">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-200">{emptyTitle}</h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">{emptyDescription}</p>
        </div>
        {emptyActionLabel && onEmptyAction && (
          <button
            type="button"
            onClick={onEmptyAction}
            className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
          >
            {emptyActionLabel}
          </button>
        )}
      </div>
    );
  }

  return <>{children}</>;
};
