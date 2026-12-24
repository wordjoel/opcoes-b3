/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './AppShell';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Mercado - Página de Cartões por Ativo
 * 
 * Exibe cartões por ativo com minigráfico, cotações, liquidez e volatilidade.
 * Grade na ordem do Profit: C. abertos, delta, bid, ask | strike | bid, ask, delta, C. abertos.
 * Ask compra, bid vende.
 */
export const MercadoPage: React.FC = () => {
  return (
    <ThemeProvider>
      <AppShell>
        <Suspense fallback={<div className="py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" aria-hidden="true" />
          <span className="ml-2">Carregando Mercado...</span>
        </div>}>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">
            Mercado B3 Opções Pro
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            Cartões por ativo com minigráfico, cotações, liquidez e volatilidade. Grade na ordem do Profit: C. abertos, delta, bid, ask | strike | bid, ask, delta, C. abertos. Ask compra, bid vende. Sem copiar a tela de terceiros.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Mini Gráfico</h3>
              <p className="text-slate-500 dark:text-slate-400">Velas com MM9 e MM21</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cotações</h3>
              <p className="text-slate-500 dark:text-slate-400">Último, bid, ask</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Liquidez</h3>
              <p className="text-slate-500 dark:text-slate-400">Volume, contratos em aberto, ofertas</p>
            </div>
            <div className="p-4 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Volatilidade</h3>
              <p className="text-slate-500 dark:text-slate-400">IV Rank, histórica, implícita</p>
            </div>
          </div>
          <div className="mt-8">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Player</h3>
            <p className="text-slate-500 dark:text-slate-400">
              onde comprar, onde vender, % possível e expectativa dos agentes (separar máximo de esperado)
            </p>
          </div>
        </div>
      </AppShell>
    </ThemeProvider>
  );