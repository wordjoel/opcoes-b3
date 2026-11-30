import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [updateServiceWorker, setUpdateServiceWorker] = useState<
    ((reloadPage?: boolean) => Promise<void>) | null
  >(null);

  useEffect(() => {
    try {
      const updateSW = registerSW({
        onNeedRefresh() {
          setNeedsRefresh(true);
        },
        onOfflineReady() {
          // Shell estático pronto para operação offline
        },
      });
      setUpdateServiceWorker(() => updateSW);
    } catch {
      // Service worker registration gracefully skipped if unsupported
    }
  }, []);

  return (
    <>
      {!isOnline && (
        <div
          role="status"
          className="fixed bottom-16 lg:bottom-4 left-4 right-4 sm:right-auto sm:max-w-md z-50 flex items-center gap-2.5 rounded-lg border border-amber-400 dark:border-amber-500/40 bg-amber-50 dark:bg-[#1A160B] px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-200 shadow-xl"
        >
          <WifiOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
          <span>
            Modo Offline — Interface estática disponível; dados de mercado e API requerem conexão ativa.
          </span>
        </div>
      )}

      {needsRefresh && (
        <div
          role="status"
          className="fixed bottom-16 lg:bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg border border-blue-300 dark:border-blue-500/40 bg-white dark:bg-[#0F172A] px-4 py-2.5 text-xs text-slate-900 dark:text-slate-100 shadow-xl"
        >
          <span>Nova versão do aplicativo disponível.</span>
          <button
            type="button"
            onClick={() => updateServiceWorker?.(true)}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Atualizar
          </button>
        </div>
      )}
    </>
  );
};
