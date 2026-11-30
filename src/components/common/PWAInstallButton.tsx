import React, { useState } from 'react';
import { Download, Share, X, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'settings';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'settings') {
      return (
        <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
          Aplicativo instalado em modo standalone
        </span>
      );
    }
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Instalar App</span>
      </button>
    );
  }

  if (isIOS || variant === 'settings') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#161F33] px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>{isIOS ? 'Instalar no iOS' : 'Como Instalar (PWA)'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-guide-title"
          >
            <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#111827] p-6 shadow-2xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 id="pwa-guide-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    Instalação do B3 Opções Pro (PWA)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Android, Windows/Desktop (Chrome/Edge) e iPhone/iPad (Safari)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                  aria-label="Fechar instruções"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-3.5">
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5 flex items-center gap-1.5">
                    <Share className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                    <span>iPhone e iPad (iOS Safari)</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-slate-700 dark:text-slate-300">
                    <li>Abra esta página diretamente no navegador <strong>Safari</strong>.</li>
                    <li>Toque no botão <strong>Compartilhar</strong> na barra inferior ou superior.</li>
                    <li>Role as opções e selecione <strong>Adicionar à Tela de Início</strong>.</li>
                    <li>Confirme o nome <strong>B3 Opções</strong> e toque em <strong>Adicionar</strong>.</li>
                  </ol>
                  <p className="mt-2 text-[11px] text-amber-700 dark:text-amber-300/90">
                    Limitação iOS: O WebKit/Safari não dispara prompt automático de instalação (beforeinstallprompt) e limita armazenamento offline prolongado sem uso frequente.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-3.5">
                  <div className="font-semibold text-slate-900 dark:text-slate-100 mb-1">Android e Windows (Chrome / Edge)</div>
                  <p className="text-slate-700 dark:text-slate-300">
                    Quando o navegador habilitar o critério de instalação, o botão <strong>Instalar App</strong> aparece automaticamente no topo. Também é possível instalar pelo ícone de computador/aplicativo na barra de endereços.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
