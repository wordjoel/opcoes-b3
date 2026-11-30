import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  FileCode2,
  LayoutGrid,
  Moon,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Sun,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useLocalPreferences } from '../../hooks/useLocalPreferences';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { getAuthSession, setAuthSession } from '../../services/apiClient';
import { DashboardWidgetId } from '../../types/api';
import { PWAInstallButton } from '../common/PWAInstallButton';

const DASHBOARD_WIDGETS: Array<{ id: DashboardWidgetId; label: string }> = [
  { id: 'market_summary', label: 'Resumo de Mercado' },
  { id: 'risk_indicators', label: 'Indicadores de Risco' },
  { id: 'alerts', label: 'Alertas & Desempenho' },
  { id: 'top_opportunities', label: 'Melhores Oportunidades' },
  { id: 'followed_assets', label: 'Ativos Acompanhados' },
  { id: 'strategy_ranking', label: 'Ranking de Estratégias' },
  { id: 'upcoming_dividends', label: 'Dividendos Próximos' },
  { id: 'jarbas_activity', label: 'Atividades do Jarbas' },
];

export const SettingsPage: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const { preferences, updatePreference, resetPreferences } = useLocalPreferences();
  const isOnline = useOnlineStatus();
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [authTokenDraft, setAuthTokenDraft] = useState(getAuthSession().accessToken ?? '');
  const [authEmailDraft, setAuthEmailDraft] = useState(getAuthSession().userEmail ?? '');

  const handleSaveBackend = (e: React.FormEvent) => {
    e.preventDefault();
    if (authTokenDraft.trim()) {
      setAuthSession({
        status: 'authenticated',
        accessToken: authTokenDraft.trim(),
        userEmail: authEmailDraft.trim() || undefined,
      });
    } else {
      setAuthSession({ status: 'unauthenticated' });
    }
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Backend Integration Settings */}
        <form
          onSubmit={handleSaveBackend}
          className="xl:col-span-7 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Server className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Integração com Backend (FastAPI + Turso)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Configuração de URL base e credenciais de sessão para integração via Kilo Code.
                </p>
              </div>
            </div>
            <span
              className={`text-xs font-medium whitespace-nowrap ${
                preferences.backendBaseUrl.trim()
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {preferences.backendBaseUrl.trim() ? 'URL Configurada' : 'Modo Demonstrativo'}
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="cfg-api-url" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                URL Base da API FastAPI (ou variável VITE_API_BASE_URL)
              </label>
              <input
                id="cfg-api-url"
                type="url"
                value={preferences.backendBaseUrl}
                onChange={(e) => updatePreference('backendBaseUrl', e.target.value)}
                placeholder="https://api.seu-backend-fastapi.com"
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono placeholder:text-slate-400 dark:placeholder:text-slate-600 focus:outline-none focus:border-blue-500"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Deixe em branco para operar exclusivamente com o conjunto demonstrativo local sem simular conexão.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cfg-auth-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Identificação do Operador (Sessão)
                </label>
                <input
                  id="cfg-auth-email"
                  type="email"
                  value={authEmailDraft}
                  onChange={(e) => setAuthEmailDraft(e.target.value)}
                  placeholder="usuario@dominio.com.br"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="cfg-auth-token" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Bearer Token em Memória (Sessão Atual)
                </label>
                <input
                  id="cfg-auth-token"
                  type="password"
                  value={authTokenDraft}
                  onChange={(e) => setAuthTokenDraft(e.target.value)}
                  placeholder="Não persistido em localStorage"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
              <div>
                <label htmlFor="cfg-selic" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Taxa Livre de Risco Padrão (Selic % a.a.)
                </label>
                <input
                  id="cfg-selic"
                  type="number"
                  step="0.25"
                  min="1"
                  max="30"
                  value={preferences.defaultRiskFreeRate}
                  onChange={(e) => updatePreference('defaultRiskFreeRate', Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>

              <div>
                <label htmlFor="cfg-mult" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Lote Padrão de Opções (B3)
                </label>
                <input
                  id="cfg-mult"
                  type="number"
                  step="100"
                  min="100"
                  value={preferences.defaultContractMultiplier}
                  onChange={(e) =>
                    updatePreference('defaultContractMultiplier', Number(e.target.value))
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3.5 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
              >
                Aplicar Configurações
              </button>
              <button
                type="button"
                onClick={resetPreferences}
                className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3.5 py-2 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
              >
                Restaurar Padrões
              </button>
            </div>
            {savedFeedback && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Preferências atualizadas
              </span>
            )}
          </div>
        </form>

        {/* Right Column: Theme + PWA + Security */}
        <div className="xl:col-span-5 space-y-6">
          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Palette className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Aparência e Tema Visual
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Alternância imediata entre modo claro e escuro em toda a plataforma e PWA.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'light'
                    ? 'bg-blue-50 border-blue-400 text-blue-700'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" />
                <span>Modo Claro</span>
              </button>

              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                  theme === 'dark'
                    ? 'bg-blue-600/20 border-blue-500/40 text-blue-300'
                    : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Moon className="w-4 h-4 text-blue-400" aria-hidden="true" />
                <span>Modo Escuro</span>
              </button>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Progressive Web App (PWA) e Offline
              </h2>
            </div>

            <dl className="divide-y divide-slate-200 dark:divide-white/[0.06] text-xs">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Conectividade do Navegador</dt>
                <dd
                  className={
                    isOnline
                      ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                      : 'text-amber-600 dark:text-amber-400 font-medium'
                  }
                >
                  {isOnline ? 'Online' : 'Offline (Modo Estático)'}
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Política de Cache (Workbox)</dt>
                <dd className="text-slate-800 dark:text-slate-200 text-right">Shell estático · API NetworkOnly</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Manifest e Ícones</dt>
                <dd className="text-slate-800 dark:text-slate-200 font-mono">192px · 512px · Maskable · Apple 180px</dd>
              </div>
            </dl>

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <PWAInstallButton variant="settings" />
              <Link
                to="/lite"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap"
              >
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Abrir Versão PWA Enxuta</span>
              </Link>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-3.5 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed space-y-1.5">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Limitações Documentadas no iOS (Safari/WebKit)
              </div>
              <p>
                O iOS não suporta instalação automática via evento{' '}
                <code className="text-slate-900 dark:text-slate-300">beforeinstallprompt</code>; o usuário deve usar{' '}
                <em>Compartilhar &gt; Adicionar à Tela de Início</em> no Safari. Além disso, o Safari pode limpar caches de Service Worker após períodos prolongados sem abertura do app, e notificações push em segundo plano exigem autorização explícita em app instalado na Tela de Início (iOS 16.4+).
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Personalização do Dashboard Executivo
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Ative ou oculte módulos da tela inicial conforme seu fluxo de análise.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DASHBOARD_WIDGETS.map((w) => {
                const active = preferences.visibleDashboardWidgets.includes(w.id);
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      const next = active
                        ? preferences.visibleDashboardWidgets.filter((id) => id !== w.id)
                        : [...preferences.visibleDashboardWidgets, w.id];
                      updatePreference('visibleDashboardWidgets', next);
                    }}
                    className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-600/20 border-blue-300 dark:border-blue-500/40 text-blue-800 dark:text-blue-200'
                        : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {active ? '✓ ' : ''}
                    {w.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Segurança e Escopo Analítico
              </h2>
            </div>
            <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-2 leading-relaxed list-disc list-inside">
              <li>Plataforma exclusiva para análise e simulação matemática (Black-Scholes).</li>
              <li>Sem envio de ordens, roteamento ou execução automática em corretoras.</li>
              <li>Dados financeiros sensíveis nunca são armazenados em cache público do Service Worker.</li>
              <li>
                Documentação técnica completa para o Kilo Code em{' '}
                <code className="text-blue-600 dark:text-blue-300">docs/INTEGRACAO_BACKEND.md</code>.
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Documented Contracts & Backend-Dependent Features */}
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FileCode2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Contratos Documentados, Endpoints Propostos e Dependências do Backend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Referência direta para mapeamento no backend FastAPI + Turso via Kilo Code (sem presumir rotas ativas).
              </p>
            </div>
          </div>
          <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
            Proposto para Alinhamento
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120] p-4 space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
              Funcionalidades que Dependem Obrigatoriamente do Backend
            </h3>
            <ul className="list-disc list-inside text-slate-600 dark:text-slate-400 space-y-1.5 leading-relaxed">
              <li>Cotações em tempo real/intraday B3, cadeia completa de opções e IV histórica.</li>
              <li>Backtesting histórico com séries reais armazenadas no banco Turso.</li>
              <li>Cálculos definitivos de margem B3, ajuste ex-provento e tributação nas Calculadoras.</li>
              <li>Execução real de agentes Jarbas IA, histórico persistido e alertas push/CVM.</li>
              <li>Persistência multi-dispositivo de Carteira, Favoritos e Regras de Monitoramento.</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120] p-4 space-y-2">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
              Contratos & Rotas Sugeridas (Alinhamento FastAPI)
            </h3>
            <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300 space-y-1">
              <div>GET /api/v1/mercado/resumo → MarketOverviewData</div>
              <div>GET /api/v1/universo → PaginatedResult&lt;B3UniverseAsset&gt;</div>
              <div>GET /api/v1/scanner/oportunidades → ScannerOpportunity[]</div>
              <div>GET /api/v1/dividendos/agenda → DividendEvent[]</div>
              <div>POST /api/v1/calculadoras/precificacao → BlackScholesResult</div>
              <div>POST /api/v1/backtesting/executar → BacktestResult</div>
              <div>POST /api/v1/jarbas/consultar → JarbasMessage</div>
              <div>GET /api/v1/agentes/estado → JarbasAgentInfo[]</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
