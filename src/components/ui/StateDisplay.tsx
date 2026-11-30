import React from 'react';
import { AlertTriangle, PlugZap } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface StateDisplayProps {
  title: string;
  description: string;
  errorReason?: 'offline' | 'unconfigured' | 'network_error' | 'unauthorized';
}

export const StateDisplay: React.FC<StateDisplayProps> = ({
  title,
  description,
  errorReason = 'unconfigured',
}) => {
  const { setDataSourceMode, setActivePage } = useApp();

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#0D1422] p-8 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-slate-700/80 bg-[#121C2E] text-cyan-400">
        {errorReason === 'offline' || errorReason === 'network_error' ? (
          <AlertTriangle className="h-5 w-5 text-amber-400" />
        ) : (
          <PlugZap className="h-5 w-5 text-cyan-400" />
        )}
      </div>
      <h3 className="mt-4 font-display text-base font-semibold text-slate-100">{title}</h3>
      <p className="mx-auto mt-2 max-w-lg text-sm text-slate-400">{description}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          onClick={() => setDataSourceMode('demo')}
          className="rounded-lg bg-violet-600/20 border border-violet-500/40 px-4 py-2 text-xs font-medium text-violet-200 hover:bg-violet-600/30 transition-colors whitespace-nowrap"
        >
          Visualizar Componentes (Modo Demonstração)
        </button>
        <button
          onClick={() => setActivePage('settings')}
          className="rounded-lg border border-slate-700 bg-[#121C2E] px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          Verificar Contratos de Integração
        </button>
      </div>
    </div>
  );
};
