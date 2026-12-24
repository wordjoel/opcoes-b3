/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './AppShell';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Análise - Página de Análise Completa
 * 
 * Exibe análises quantitativa, fundamentalista, técnica e do Laboratório.
 * smile, termo, IV Rank, gregas, superfície 3D, cenários, Laboratório.
 * Velas com MM9 e MM21. Grade na ordem do Profit.
 */
export const AnalisePage: React.FC = () => {
  return (
    <ThemeProvider>
      <AppShell>
        <Suspense fallback={<div className="py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" aria-hidden="true" />
          <span className="ml-2">Carregando Análise...</span>
        </div>}>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">
            Análise B3 Opções Pro
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            Análise quantitativa, fundamentalista, técnica e do Laboratório. smile, termo, IV Rank, gregas, superfície 3D, cenários, Laboratório. Velas com MM9 e MM21. Grade na ordem do Profit: C. abertos, delta, bid, ask | strike | bid, ask, delta, C. abertos.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Quantitativa</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Modelos de Black-Scholes, POP, ROI, Payoff e indicadores técnicos
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Fundamentalista</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Balanços, dívida, dividendos e eventos corporativos
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Técnica</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Médias móveis, topos e fundos, regime, IV Rank, gregas
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Laboratório</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Cenários, superfície 3D de gregas e simulações de payoff
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Smile e Termo</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Superfície de implied volatility e contratos de termo
              </p>
            </div>
          </div>
          <div className="mt-8">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Grade do Profit</h3>
            <p className="text-slate-500 dark:text-slate-400">
              C. abertos, delta, bid, ask | strike | bid, ask, delta, C. abertos. Ask compra, bid vende.
            </p>
          </div>
        </div>
      </AppShell>
    </ThemeProvider>
  );