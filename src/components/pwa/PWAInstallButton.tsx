import React, { useState } from 'react';
import { Download, RefreshCw, Share, X } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div className="flex items-center gap-2 shrink-0">
      {needRefresh && (
        <button
          onClick={() => updateServiceWorker(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-medium text-cyan-200 hover:bg-cyan-500/25 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          title="Nova versão do B3 Opções Pro disponível"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Atualizar App
        </button>
      )}

      {!isInstalled && isInstallable && (
        <button
          onClick={install}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Download className="h-3.5 w-3.5" />
          {compact ? 'Instalar' : 'Instalar App'}
        </button>
      )}

      {!isInstalled && !isInstallable && isIOS && (
        <>
          <button
            onClick={() => setShowIOSGuide(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#121C2E] px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Share className="h-3.5 w-3.5 text-cyan-400" />
            Instalar iOS
          </button>

          {showIOSGuide && (
            <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-[#0D1422] p-6 shadow-2xl">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    Instalar no iPhone / iPad
                  </h3>
                  <button
                    onClick={() => setShowIOSGuide(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    aria-label="Fechar guia"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <ol className="mt-4 space-y-2.5 text-sm text-slate-300">
                  <li>1. Toque no ícone <strong>Compartilhar</strong> na barra do Safari.</li>
                  <li>2. Role até <strong>Adicionar à Tela de Início</strong>.</li>
                  <li>3. Confirme em <strong>Adicionar</strong> para abrir em tela cheia.</li>
                </ol>
                <button
                  onClick={() => setShowIOSGuide(false)}
                  className="mt-5 w-full rounded-xl bg-slate-800 py-2.5 text-sm font-medium text-slate-100 hover:bg-slate-700 transition-colors"
                >
                  Entendido
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {needRefresh && (
        <button
          onClick={() => setNeedRefresh(false)}
          className="sr-only"
          aria-hidden="true"
        >
          Dispensar
        </button>
      )}
    </div>
  );
};
