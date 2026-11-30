import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  Bot,
  CalendarDays,
  Cpu,
  Radar,
  ShieldAlert,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { DEMO_DIVIDEND_EVENTS, DEMO_JARBAS_ANALYSIS_HISTORY } from '../../data/demoExtendedData';
import { DEMO_NOTIFICATIONS, DEMO_OPPORTUNITIES, DEMO_RISK_SUMMARY, DEMO_STRATEGIES_CATALOG } from '../../data/demoMarketData';
import { useLocalPreferences } from '../../hooks/useLocalPreferences';
import { fetchMarketOverview } from '../../services/marketService';
import { DashboardWidgetId } from '../../types/api';
import { MarketOverviewData } from '../../types/market';
import { formatBRL, formatCompactCurrency, formatDateBR, formatPercent } from '../../utils/formatters';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { MetricCard } from '../common/MetricCard';
import { SyncStatusBar } from '../common/SyncStatusBar';

const WIDGET_LABELS: Array<{ id: DashboardWidgetId; label: string }> = [
  { id: 'market_summary', label: 'Resumo de Mercado' },
  { id: 'risk_indicators', label: 'Indicadores de Risco' },
  { id: 'alerts', label: 'Alertas & Desempenho' },
  { id: 'top_opportunities', label: 'Melhores Oportunidades' },
  { id: 'followed_assets', label: 'Ativos Acompanhados' },
  { id: 'strategy_ranking', label: 'Ranking de Estratégias' },
  { id: 'upcoming_dividends', label: 'Dividendos Próximos' },
  { id: 'jarbas_activity', label: 'Atividades do Jarbas' },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const { preferences, updatePreference } = useLocalPreferences();
  const [overview, setOverview] = useState<MarketOverviewData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCustomize, setShowCustomize] = useState(false);
  const [syncMeta, setSyncMeta] = useState({
    sourceLabel: 'Base Demonstrativa B3',
    isDemonstrative: true,
    fetchedAt: '',
  });

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    const res = await fetchMarketOverview();
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao carregar visão geral.');
    } else {
      setOverview(res.data);
      setSyncMeta({
        sourceLabel: res.sourceLabel,
        isDemonstrative: res.isDemonstrative,
        fetchedAt: res.fetchedAt,
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const isWidgetVisible = (id: DashboardWidgetId) =>
    preferences.visibleDashboardWidgets.includes(id);

  const toggleWidget = (id: DashboardWidgetId) => {
    const current = preferences.visibleDashboardWidgets;
    const next = current.includes(id)
      ? current.filter((item) => item !== id)
      : [...current, id];
    updatePreference('visibleDashboardWidgets', next);
  };

  const topOpportunities = DEMO_OPPORTUNITIES.slice(0, 4);
  const featuredStrategies = DEMO_STRATEGIES_CATALOG.filter((s) =>
    ['bull-call-spread', 'covered-call', 'iron-condor'].includes(s.id)
  );
  const unreadAlerts = DEMO_NOTIFICATIONS.slice(0, 3);
  const upcomingDividends = DEMO_DIVIDEND_EVENTS.slice(0, 4);
  const recentJarbas = DEMO_JARBAS_ANALYSIS_HISTORY.slice(0, 2);

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Dashboard executivo com indicadores, oportunidades, dividendos, risco e status do Jarbas (base demonstrativa B3)" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1">
          <SyncStatusBar
            sourceLabel={syncMeta.sourceLabel}
            isDemonstrative={syncMeta.isDemonstrative}
            lastSyncedAt={syncMeta.fetchedAt}
            isRefreshing={isLoading}
            onRefresh={loadData}
          />
        </div>
        <button
          type="button"
          onClick={() => setShowCustomize((v) => !v)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200/90 dark:border-white/[0.1] module-glass px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500/40 cursor-pointer shrink-0"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <span>Personalizar Painéis ({preferences.visibleDashboardWidgets.length}/8)</span>
        </button>
      </div>

      {showCustomize && (
        <section className="rounded-xl border border-blue-200 dark:border-blue-500/30 module-glass p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Personalização dos Blocos do Dashboard Executivo
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Escolha quais painéis permanecem visíveis na sua tela inicial (preferência salva localmente).
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updatePreference(
                  'visibleDashboardWidgets',
                  WIDGET_LABELS.map((w) => w.id)
                )
              }
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
            >
              Exibir todos
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {WIDGET_LABELS.map((w) => {
              const active = isWidgetVisible(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => toggleWidget(w.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-[#0B1120] border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {w.label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      <DataStateView isLoading={isLoading} error={error} isEmpty={!overview} onRetry={loadData}>
        {overview && (
          <div className="space-y-6">
            {/* Market Indicators Row */}
            {isWidgetVisible('market_summary') && (
              <section aria-label="Indicadores de mercado">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Resumo do Mercado
                  </h2>
                  <span className="text-xs text-slate-500">Base demonstrativa · B3</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {overview.indicators.map((ind) => {
                    const formattedVal =
                      ind.unit === 'pts'
                        ? ind.value.toLocaleString('pt-BR')
                        : ind.unit === 'BRL'
                        ? formatBRL(ind.value)
                        : `${ind.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}%`;
                    const deltaStr =
                      ind.changePercent === 0 ? 'Referência' : formatPercent(ind.changePercent);
                    const tone =
                      ind.changePercent > 0
                        ? 'positive'
                        : ind.changePercent < 0
                        ? 'negative'
                        : 'info';
                    return (
                      <MetricCard
                        key={ind.id}
                        label={`${ind.symbol} · ${ind.name}`}
                        value={formattedVal}
                        delta={deltaStr}
                        deltaTone={tone}
                        subtext={ind.referenceLabel}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            {/* Operational Summary KPIs & Risk */}
            {isWidgetVisible('risk_indicators') && (
              <section aria-label="Resumo analítico e risco">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <MetricCard
                    label="Oportunidades Identificadas"
                    value={String(DEMO_OPPORTUNITIES.length)}
                    delta="3 Alta Seletividade"
                    deltaTone="positive"
                    subtext="Scanner demonstrativo multi-critério"
                    onClick={() => navigate('/scanner')}
                  />
                  <MetricCard
                    label="ROI Potencial Máximo (Top)"
                    value={formatPercent(
                      Math.max(...DEMO_OPPORTUNITIES.map((o) => o.potentialRoi)),
                      false,
                      1
                    )}
                    delta="R/R até 2,95:1"
                    deltaTone="info"
                    subtext="Estimativa teórica sobre risco definido"
                    onClick={() => navigate('/rankings')}
                  />
                  <MetricCard
                    label="Exposição Máxima ao Risco"
                    value={formatBRL(DEMO_RISK_SUMMARY.capitalAtRisk, 0)}
                    delta={`Nocional ${formatCompactCurrency(DEMO_RISK_SUMMARY.totalNotionalExposure)}`}
                    deltaTone="warning"
                    subtext="Theta diário simulado +R$ 64,80"
                    onClick={() => navigate('/risco')}
                  />
                  <MetricCard
                    label="Ativos Acompanhados"
                    value={String(overview.assets.length)}
                    delta={`${unreadAlerts.filter((a) => !a.read).length} alertas ativos`}
                    deltaTone="neutral"
                    subtext="Abrir Rastreador Inteligente"
                    onClick={() => navigate('/rastreador')}
                  />
                </div>
              </section>
            )}

            {/* Performance Chart + Recent Alerts */}
            {isWidgetVisible('alerts') && (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
                <section className="xl:col-span-2 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Histórico Comparativo Simulado (Base 100)
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Série ilustrativa de referência visual — não representa retorno histórico real da B3.
                    </p>
                  </div>
                  <Link
                    to="/backtesting"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 dark:hover:text-blue-300 whitespace-nowrap"
                  >
                    <span>Configurar Backtest Real</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={overview.performanceSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid
                        stroke={isDark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.08)'}
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        dataKey="label"
                        stroke="#64748B"
                        tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                      />
                      <YAxis
                        domain={[98, 108]}
                        stroke="#64748B"
                        tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                        tickFormatter={(v) => `${Number(v).toFixed(0)}`}
                        width={42}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                          border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: isDark ? '#F8FAFC' : '#0F172A',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line
                        type="monotone"
                        dataKey="portfolioSimulated"
                        name="Estratégia Simulada"
                        stroke="#10B981"
                        strokeWidth={2.2}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="ibovBenchmark"
                        name="IBOV (Ref.)"
                        stroke="#3B82F6"
                        strokeWidth={1.8}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="cdiBenchmark"
                        name="CDI (Ref.)"
                        stroke="#94A3B8"
                        strokeWidth={1.5}
                        strokeDasharray="4 4"
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Alertas de Mercado
                      </h2>
                    </div>
                    <Link
                      to="/monitoramento"
                      className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                    >
                      Ver todos
                    </Link>
                  </div>

                  <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                    {unreadAlerts.map((alert) => {
                      const badgeColor =
                        alert.severity === 'alert'
                          ? 'text-rose-600 dark:text-rose-400'
                          : alert.severity === 'warning'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-blue-600 dark:text-blue-400';
                      return (
                        <div key={alert.id} className="py-3 first:pt-0 last:pb-0">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                              {alert.ticker}
                            </span>
                            <span className={`font-medium ${badgeColor}`}>
                              {alert.severity === 'alert'
                                ? 'Alerta'
                                : alert.severity === 'warning'
                                ? 'Atenção'
                                : 'Informativo'}
                            </span>
                          </div>
                          <div className="text-xs font-medium text-slate-900 dark:text-slate-200 mt-1">
                            {alert.title}
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                            {alert.message}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Exposição de Risco</span>
                  <Link
                    to="/risco"
                    className="inline-flex items-center gap-1 text-slate-800 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 font-medium"
                  >
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                    <span>Matriz de Estresse</span>
                  </Link>
                </div>
              </section>
            </div>
            )}

            {/* Best Opportunities Table */}
            {isWidgetVisible('top_opportunities') && (
            <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Radar className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Melhores Oportunidades (Demonstrativo)
                  </h2>
                </div>
                <Link
                  to="/scanner"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                >
                  <span>Abrir Scanner Completo</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </Link>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-white/[0.06] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                      <th className="py-3 px-4">Série</th>
                      <th className="py-3 px-4">Ativo</th>
                      <th className="py-3 px-4">Estratégia Sugerida</th>
                      <th className="py-3 px-4 text-right">Strike</th>
                      <th className="py-3 px-4 text-right">Prêmio</th>
                      <th className="py-3 px-4 text-right">Prob. Est.</th>
                      <th className="py-3 px-4 text-right">ROI Potencial</th>
                      <th className="py-3 px-4 text-right">Risco</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs">
                    {topOpportunities.map((opp) => (
                      <tr
                        key={opp.id}
                        onClick={() => navigate(`/ativos/${opp.underlyingTicker}`)}
                        className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                          {opp.optionTicker}{' '}
                          <span
                            className={
                              opp.optionType === 'CALL'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }
                          >
                            {opp.optionType}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {opp.underlyingTicker}
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{opp.strategyHint}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {formatBRL(opp.strike)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {formatBRL(opp.premium)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-blue-600 dark:text-blue-400">
                          {formatPercent(opp.estimatedProbability, false, 1)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatPercent(opp.potentialRoi, true, 1)}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap font-medium">
                          <span
                            className={
                              opp.riskLevel === 'Baixo'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : opp.riskLevel === 'Moderado'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }
                          >
                            {opp.riskLevel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            )}

            {/* Monitored Assets & Featured Strategies */}
            {(isWidgetVisible('followed_assets') || isWidgetVisible('strategy_ranking')) && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {isWidgetVisible('followed_assets') && (
              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Ativos Acompanhados B3
                  </h2>
                  <Link
                    to="/rastreador"
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                  >
                    Abrir Rastreador
                  </Link>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                  {overview.assets.map((asset) => (
                    <button
                      key={asset.ticker}
                      type="button"
                      onClick={() => navigate(`/ativos/${asset.ticker}`)}
                      className="w-full py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-white/[0.02] rounded-md px-1 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {asset.ticker}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {asset.companyName}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          IV {asset.ivCurrent.toFixed(1)}% · IV Rank {asset.ivRank} · {asset.optionsCount} séries
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {formatBRL(asset.spotPrice)}
                        </div>
                        <div
                          className={`text-xs ${
                            asset.changePercent >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {formatPercent(asset.changePercent)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>
              )}

              {isWidgetVisible('strategy_ranking') && (
              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Ranking de Estratégias em Destaque
                    </h2>
                  </div>
                  <Link
                    to="/estrategias"
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                  >
                    Catálogo (13)
                  </Link>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
                  {featuredStrategies.map((st) => (
                    <div
                      key={st.id}
                      className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {st.name}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Cenário: {st.outlook}</span>
                          <span aria-hidden="true">·</span>
                          <span>Risco {st.riskProfile}</span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                          {st.objective}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/laboratorio?strategy=${st.id}`)}
                        className="rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-600/10 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Simular Payoff
                      </button>
                    </div>
                  ))}
                </div>
              </section>
              )}
            </div>
            )}

            {/* Upcoming Dividends + Recent Jarbas Activity */}
            {(isWidgetVisible('upcoming_dividends') || isWidgetVisible('jarbas_activity')) && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {isWidgetVisible('upcoming_dividends') && (
              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Dividendos & Data-Ex Próximos
                    </h2>
                  </div>
                  <Link
                    to="/dividendos"
                    className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                  >
                    Inteligência de Dividendos
                  </Link>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-white/[0.06] text-xs">
                  {upcomingDividends.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={() => navigate('/dividendos')}
                      className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-white/[0.02] rounded px-1 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {ev.ticker}
                          </span>
                          <span className="text-slate-500 dark:text-slate-400">{ev.eventType}</span>
                          <span
                            className={`text-[11px] font-medium ${
                              ev.optionImpactSeverity === 'Alto'
                                ? 'text-rose-600 dark:text-rose-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            Impacto {ev.optionImpactSeverity}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                          Data-Com {formatDateBR(ev.dataCom)} · Data-Ex {formatDateBR(ev.dataEx)}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatBRL(ev.valuePerShare)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {ev.yieldOnPricePercent.toFixed(2)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              )}

              {isWidgetVisible('jarbas_activity') && (
              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Atividades Recentes do Jarbas IA
                      </h2>
                    </div>
                    <Link
                      to="/agentes"
                      className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                    >
                      <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ver 6 Agentes</span>
                    </Link>
                  </div>

                  <div className="space-y-3">
                    {recentJarbas.map((rec) => (
                      <div
                        key={rec.id}
                        className="rounded-lg border border-slate-200/80 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-slate-100">
                            {rec.agentName} · <span className="font-mono">{rec.ticker}</span>
                          </span>
                          <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400">
                            {rec.dataQualityLabel}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                          {rec.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 dark:border-white/[0.06] flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Execução real de agentes depende do FastAPI
                  </span>
                  <Link
                    to="/jarbas"
                    className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                  >
                    <span>Abrir Jarbas IA</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </section>
              )}
            </div>
            )}
          </div>
        )}
      </DataStateView>
    </div>
  );
};

