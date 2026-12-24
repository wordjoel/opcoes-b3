/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './AppShell';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Central de Comando - Página Principal
 * 
 * Agrupa os principais módulos de mercado, alertas, oportunidades e riscos.
 * Exibe o orchestrador da árvore de agentes e agentes trabalhando.
 */
export const CentralPage: React.FC = () => {
  return (
    <ThemeProvider>
      <AppShell>
        <Suspense fallback={<div className="py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" aria-hidden="true" />
          <span className="ml-2">Carregando Central de Comando...</span>
        </div>}>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">
            Central de Comando B3 Opções Pro
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Mercado</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Cartões por ativo com minigráfico, cotações, liquidez e volatilidade
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Alertas</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Sistema de alertas de condições de mercado e travas
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Oportunidades</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Radar de oportunidades eGarimpeiro ativo
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Riscos</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Exposição, perda máxima e gestão de risco consolidada
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Agentes</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Hierarquia: Rei > Conde Presidente > Conde Príncipe > Duques > Marquês
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Teses</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Visão geral das teses em análise para os ativos pilot
              </p>
            </div>
          </div>
        </div>
      </AppShell>
    </ThemeProvider>
  );