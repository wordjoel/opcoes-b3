import React from 'react';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { formatDateTimeBR } from '../../utils/formatters';

interface SyncStatusBarProps {
  sourceLabel: string;
  isDemonstrative: boolean;
  lastSyncedAt?: string;
  isRefreshing?: boolean;
  onRefresh?: () => void;
}

export const SyncStatusBar: React.FC<SyncStatusBarProps> = ({
  sourceLabel,
  isDemonstrative,
  lastSyncedAt,
  isRefreshing = false,
  onRefresh,
}) => {
  const isOnline = useOnlineStatus();

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 dark:border-white/[0.08] module-glass px-3.5 py-2 text-xs text-slate-600 dark:text-slate-400">
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span
          className={`inline-flex items-center gap-1 font-medium ${
            isOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
          }`}
        >
          {isOnline ? <Wifi className="w-3.5 h-3.5" aria-hidden="true" /> : <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />}
          <span>{isOnline ? 'Sincronizado' : 'Offline'}</span>
        </span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{sourceLabel}</span>
        {isDemonstrative && (
          <>
            <span aria-hidden="true">·</span>
            <span className="text-amber-600 dark:text-amber-400 font-medium">Demonstrativo</span>
          </>
        )}
        {lastSyncedAt && (
          <>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono tabular-nums text-[11px]">
              Atualizado em {formatDateTimeBR(lastSyncedAt)}
            </span>
          </>
        )}
      </div>

      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-white/[0.1] bg-white/70 dark:bg-[#0B1120]/70 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] disabled:opacity-50 transition-colors cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{isRefreshing ? 'Atualizando...' : 'Atualizar dados'}</span>
        </button>
      )}
    </div>
  );
};
