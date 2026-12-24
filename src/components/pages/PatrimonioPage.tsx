/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './AppShell';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Patrimônio - Página de Carteiras e Posicionamento
 * 
 * Exibe carteiras, posições, proventos, risco consolidado e placar.
 * Integra proventos e risco consolidado.
 */
export const PatrimonioPage: React.FC = () => {
  return (
    <ThemeProvider>
      <AppShell>
        <Suspense fallback={<div className="py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" aria-hidden="true" />
          <span className="ml-2">Carregando Patrimônio...</span>
        </div>}>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">
            Patrimônio B3 Opções Pro
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            Carteiras, posições, proventos, risco consolidado e placar. Integra proventos e risco consolidado.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Carteiras</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Distribuição de ativos e posições por estratégia
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Posicionamento</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Posições abertas por ativo (PETR4, VALE3, BBAS3, ITUB4)
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Proventos</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Dividends, juros sobre capital próprio e direitos de subscrição
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Risco Consolidado</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Exposição total, Value-at-Risk e limites por ativo
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Placar</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Performance agregada por ativo e estratégia
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Proventos Por Ativo</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Dividendos e JCP por ativo com datas de corte e ex-dividendo
              </p>
            </div>
          </div>
          <div className="mt-8">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Integração com Agentes</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Hierarquia: Rei > Conde Presidente > Conde Príncipe > Duques > Marquês
            </p>
          </div>
        </div>
      </AppShell>
    </ThemeProvider>
  );