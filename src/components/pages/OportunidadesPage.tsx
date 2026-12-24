/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './AppShell';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Oportunidades - Página de Radar e Garimpeiro
 * 
 * Exibe Radar, Garimpeiro, travas, renda, proteção, fluxo diário e mapa por setor.
 * Resumo: ganho e perda máximos, total, break-even, POP; aviso de perna faltando.
 * Player: onde comprar, onde vender, % possível e expectativa dos agentes.
 */
export const OportunidadesPage: React.FC = () => {
  return (
    <ThemeProvider>
      <AppShell>
        <Suspense fallback={<div className="py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" aria-hidden="true" />
          <span className="ml-2">Carregando Oportunidades...</span>
        </div>}>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">
            Oportunidades B3 Opções Pro
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            Radar de oportunidades, Garimpeiro, travas, renda, proteção, fluxo diário e mapa por setor. Resumo: ganho e perda máximos, total, break-even, POP; aviso de perna faltando. Player: onde comprar, onde vender, % possível e expectativa dos agentes (separar máximo de esperado).
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Radar</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Triagem de ativos com potencial de travas e oportunidades
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Garimpeiro</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Busca ativa de ativos com sub-valuation e alto potencial
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Travas</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Controle de posições e limitação de exposição por ativo
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Renda</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Estratégias de renda fixa e opções sobre ativos de renda
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Proteção</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Estratégias de proteção e hedge para posições existentes
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Fluxo Diário</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Movimentação diária e volume negociado por ativo
              </p>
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