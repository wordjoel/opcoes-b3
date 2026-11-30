import React from 'react';
import { Database, Eye, Server } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { APP_ENV_CONFIG } from '../../services/config';

export const DataModeBanner: React.FC = () => {
  const { dataSourceMode, setDataSourceMode } = useApp();
  const hasBackendUrl = Boolean(APP_ENV_CONFIG.apiBaseUrl);

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-xl border border-slate-800/90 bg-[#0D1422] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start sm:items-center gap-2.5 text-xs">
        {dataSourceMode === 'demo' ? (
          <>
            <Eye className="h-4 w-4 shrink-0 text-violet-400 mt-0.5 sm:mt-0" />
            <div className="text-slate-300">
              <span className="font-semibold text-violet-300">DEMONSTRAÇÃO</span>
              <span className="mx-1.5 text-slate-600">·</span>
              <span>
                Conjunto isolado para visualização de componentes. Dados de produção permanecem desconectados até integração OpenCode.
              </span>
            </div>
          </>
        ) : (
          <>
            <Server className="h-4 w-4 shrink-0 text-cyan-400 mt-0.5 sm:mt-0" />
            <div className="text-slate-300">
              <span className="font-semibold text-cyan-300">MODO PRODUÇÃO</span>
              <span className="mx-1.5 text-slate-600">·</span>
              <span>
                {hasBackendUrl
                  ? `Conectado ao contrato ${APP_ENV_CONFIG.apiBaseUrl}`
                  : 'Aguardando configuração de VITE_API_BASE_URL para consumir dados reais.'}
              </span>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-1 rounded-lg bg-[#070B12] p-1 border border-slate-800 self-start sm:self-auto shrink-0">
        <button
          onClick={() => setDataSourceMode('demo')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            dataSourceMode === 'demo'
              ? 'bg-violet-500/20 text-violet-200 border border-violet-500/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Demonstração
        </button>
        <button
          onClick={() => setDataSourceMode('production')}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
            dataSourceMode === 'production'
              ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="h-3 w-3" />
          Produção
        </button>
      </div>
    </div>
  );
};
