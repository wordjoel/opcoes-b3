/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { AppShell } from './AppShell';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Ferramentas - Página de Calculadoras e Configurações
 * 
 * Calculadoras e configurações do sistema. Configurações de tema,
 * preferências de usuário e ferramentas de apoio à decisão.
 */
export const FerramentasPage: React.FC = () => {
  return (
    <ThemeProvider>
      <AppShell>
        <Suspense fallback={<div className="py-16 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-400" aria-hidden="true" />
          <span className="ml-2">Carregando Ferramentas...</span>
        </div>}>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-6">
            Ferramentas B3 Opções Pro
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mb-8">
            Calculadoras e configurações do sistema. Configurações de tema, preferências de usuário e ferramentas de apoio à decisão.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Calculadoras</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Payoff, Black-Scholes, POP e indicadores técnicos
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Configurações</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Tema claro/escuro, preferências de agente e parâmetros de risco
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Agentes</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Configuração de subordinados do Conde Príncipe e Marquês
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Histórico</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Veredito, previsão, decisão e resultados executados
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Registros</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Eventos, fontes, estado e lições aprendidas (herança)
              </p>
            </div>
            <div className="p-6 bg-slate-50 dark:bg-slate-900 rounded-xl">
              <h3 className="text-xl font-medium text-slate-700 dark:text-slate-300 mb-4">Verificador de Números</h3>
              <p className="text-slate-500 dark:text-slate-400">
                Conferência de dados e validade de previsões
              </p>
            </div>
          </div>
          <div className="mt-8">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-4">Extras</h3>
            <p className="text-slate-500 dark:text-slate-400">
              Diário, Regime de mercado, Sentinela, Cartógrafo do código, Tutor de gráficos e capturas
            </p>
          </div>
        </div>
      </AppShell>
    </ThemeProvider>
  );