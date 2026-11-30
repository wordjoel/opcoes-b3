import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, CalendarDays, Coins } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { DividendsSnapshot, fetchDividendsSnapshot } from '../../services/dividendsService';
import { DividendEventType } from '../../types/dividends';
import { formatBRL, formatDateBR } from '../../utils/formatters';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { MetricCard } from '../common/MetricCard';

export const DividendsPage: React.FC = () => {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [snapshot, setSnapshot] = useState<DividendsSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<'ALL' | DividendEventType>('ALL');
  const [historyTicker, setHistoryTicker] = useState<string>('PETR4');

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    const res = await fetchDividendsSnapshot();
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao carregar agenda de dividendos.');
    } else {
      setSnapshot(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredEvents = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.events.filter((ev) => typeFilter === 'ALL' || ev.eventType === typeFilter);
  }, [snapshot, typeFilter]);

  const tickerHistory = useMemo(() => {
    if (!snapshot) return [];
    return snapshot.history.filter((h) => h.ticker === historyTicker);
  }, [snapshot, historyTicker]);

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Inteligência de Dividendos, JCP, Data-Com, Data-Ex e impacto em estratégias de opções" />

      <DataStateView isLoading={isLoading} error={error} isEmpty={!snapshot} onRetry={loadData}>
        {snapshot && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <MetricCard
                label="Eventos Mapeados na Agenda"
                value={String(snapshot.events.length)}
                delta={`${snapshot.events.filter((e) => e.status === 'Aprovado').length} aprovados`}
                deltaTone="positive"
                subtext="Dividendos e JCP demonstrativos"
              />
              <MetricCard
                label="Maior Provento por Evento"
                value={formatBRL(Math.max(...snapshot.events.map((e) => e.valuePerShare)))}
                delta="PETR4 · 3,43% no evento"
                deltaTone="info"
                subtext="Data-Com em 10/12/2026"
              />
              <MetricCard
                label="Alertas de Impacto em Opções"
                value={String(snapshot.events.filter((e) => e.optionImpactSeverity === 'Alto').length)}
                delta="Risco exercício antecipado"
                deltaTone="warning"
                subtext="Calls ITM Americanas pré Data-Ex"
              />
              <MetricCard
                label="Líder Dividend Yield (12m)"
                value="14,8%"
                delta="PETR4 · TAEE11 10,6%"
                deltaTone="positive"
                subtext="Base anualizada demonstrativa"
              />
            </div>

            {/* Radar Inteligente & Histórico */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <section className="xl:col-span-6 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Radar Inteligente: Dividendos vs. Opções
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Monitoramento de Data-Ex próxima ao vencimento e risco de exercício antecipado
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-slate-200/80 dark:divide-white/[0.06]">
                  {snapshot.radar.map((sig) => (
                    <div key={sig.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/ativos/${sig.ticker}`)}
                            className="font-mono font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                          >
                            {sig.ticker}
                          </button>
                          <span className="text-slate-500">· Data-Com em {sig.daysToDataCom}d</span>
                        </div>
                        <span
                          className={`font-medium ${
                            sig.severity === 'Alto'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          Impacto {sig.severity}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {sig.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                        {sig.description}
                      </p>
                      <div className="text-[11px] text-blue-600 dark:text-blue-400">
                        Estratégias afetadas: {sig.affectedStrategyHint}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="xl:col-span-6 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Histórico Anual de Proventos por Ação
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Evolução de R$/ação e Dividend Yield anual (demonstrativo)
                    </p>
                  </div>

                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08]">
                    {(['PETR4', 'BBAS3', 'TAEE11', 'VALE3'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setHistoryTicker(t)}
                        className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                          historyTicker === t
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tickerHistory}>
                      <CartesianGrid
                        stroke={isDark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.08)'}
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        dataKey="year"
                        stroke="#64748B"
                        tick={{ fontSize: 12, fill: isDark ? '#CBD5E1' : '#334155' }}
                      />
                      <YAxis
                        stroke="#64748B"
                        tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                        tickFormatter={(v) => `R$ ${Number(v).toFixed(1)}`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                          border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: isDark ? '#F8FAFC' : '#0F172A',
                        }}
                        formatter={(val: unknown, name: unknown) =>
                          String(name) === 'Provento/Ação'
                            ? formatBRL(Number(val))
                            : `${Number(val).toFixed(1)}%`
                        }
                      />
                      <Bar dataKey="totalPerShare" name="Provento/Ação" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs font-mono tabular-nums pt-2 border-t border-slate-200/80 dark:border-white/[0.06]">
                  {tickerHistory.map((h) => (
                    <div key={h.year} className="rounded-lg bg-slate-50/80 dark:bg-[#0B1120]/70 p-2.5">
                      <div className="text-[11px] text-slate-500">{h.year}</div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {formatBRL(h.totalPerShare)}
                      </div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        DY {h.dividendYieldPercent.toFixed(1)}% · Payout {h.payoutRatioPercent}%
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Agenda Table */}
            <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Agenda de Dividendos e JCP
                  </h2>
                </div>

                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08]">
                  {(['ALL', 'DIVIDENDO', 'JCP'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
                      className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                        typeFilter === t
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {t === 'ALL' ? 'Todos' : t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                      <th className="py-3 px-4">Ativo</th>
                      <th className="py-3 px-4">Tipo / Status</th>
                      <th className="py-3 px-4">Data-Com</th>
                      <th className="py-3 px-4">Data-Ex</th>
                      <th className="py-3 px-4">Pagamento</th>
                      <th className="py-3 px-4 text-right">Valor/Ação</th>
                      <th className="py-3 px-4 text-right">DY Evento</th>
                      <th className="py-3 px-4">Impacto nas Opções</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs">
                    {filteredEvents.map((ev) => (
                      <tr key={ev.id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => navigate(`/ativos/${ev.ticker}`)}
                            className="font-mono font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                          >
                            {ev.ticker}
                          </button>
                          <div className="text-[11px] text-slate-500">{ev.companyName}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
                            <Coins className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                            <span>{ev.eventType}</span>
                          </div>
                          <div className="text-[11px] text-slate-500">{ev.status}</div>
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {formatDateBR(ev.dataCom)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-300 whitespace-nowrap">
                          {formatDateBR(ev.dataEx)}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                          {formatDateBR(ev.paymentDate)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                          {formatBRL(ev.valuePerShare)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {ev.yieldOnPricePercent.toFixed(2)}%
                        </td>
                        <td className="py-3 px-4 max-w-xs">
                          <div
                            className={`text-[11px] font-semibold ${
                              ev.optionImpactSeverity === 'Alto'
                                ? 'text-rose-600 dark:text-rose-400'
                                : ev.optionImpactSeverity === 'Moderado'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            Risco {ev.optionImpactSeverity}
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug mt-0.5">
                            {ev.optionImpactSummary}
                          </p>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </DataStateView>
    </div>
  );
};
