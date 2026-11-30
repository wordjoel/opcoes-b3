import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Plus, Star, Trash2 } from 'lucide-react';
import { DEMO_ASSETS } from '../../data/demoMarketData';
import { fetchMonitoringSnapshot } from '../../services/monitoringService';
import {
  AlertConditionType,
  AlertRule,
  MonitoredOptionItem,
  NotificationLogEntry,
  WatchlistAssetItem,
} from '../../types/monitoring';
import { formatBRL, formatDateBR, formatDateTimeBR, formatPercent } from '../../utils/formatters';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';

const CONDITION_LABELS: Record<AlertConditionType, { label: string; unit: 'BRL' | '%' | 'dias' }> = {
  PRECO_ACIMA: { label: 'Preço acima de', unit: 'BRL' },
  PRECO_ABAIXO: { label: 'Preço abaixo de', unit: 'BRL' },
  IV_ACIMA: { label: 'Volatilidade Implícita acima de', unit: '%' },
  IV_ABAIXO: { label: 'Volatilidade Implícita abaixo de', unit: '%' },
  VENCIMENTO_PROXIMO: { label: 'Vencimento em até (dias)', unit: 'dias' },
};

export const MonitoringPage: React.FC = () => {
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState<WatchlistAssetItem[]>([]);
  const [monitoredOptions, setMonitoredOptions] = useState<MonitoredOptionItem[]>([]);
  const [alertRules, setAlertRules] = useState<AlertRule[]>([]);
  const [notifications, setNotifications] = useState<NotificationLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newTicker, setNewTicker] = useState('PETR4');
  const [newCondition, setNewCondition] = useState<AlertConditionType>('PRECO_ACIMA');
  const [newThreshold, setNewThreshold] = useState<string>('40.00');
  const [newNote, setNewNote] = useState('');

  const loadMonitoring = async () => {
    setIsLoading(true);
    setError(null);
    const res = await fetchMonitoringSnapshot();
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao carregar monitoramento.');
    } else {
      setWatchlist(res.data.watchlist);
      setMonitoredOptions(res.data.monitoredOptions);
      setAlertRules(res.data.alertRules);
      setNotifications(res.data.notifications);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadMonitoring();
  }, []);

  const toggleFavorite = (ticker: string) => {
    setWatchlist((prev) =>
      prev.map((item) =>
        item.ticker === ticker ? { ...item, isFavorite: !item.isFavorite } : item
      )
    );
  };

  const toggleAlertActive = (id: string) => {
    setAlertRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, active: !rule.active } : rule))
    );
  };

  const deleteAlert = (id: string) => {
    setAlertRules((prev) => prev.filter((rule) => rule.id !== id));
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    const numericVal = Number(newThreshold);
    if (!Number.isFinite(numericVal) || numericVal <= 0) return;

    const meta = CONDITION_LABELS[newCondition];
    const created: AlertRule = {
      id: `al-${Date.now()}`,
      targetTicker: newTicker,
      conditionType: newCondition,
      thresholdValue: numericVal,
      unit: meta.unit,
      active: true,
      createdAt: new Date().toISOString(),
      description:
        newNote.trim() || `${meta.label} ${numericVal} (${meta.unit}) em ${newTicker}`,
    };
    setAlertRules((prev) => [created, ...prev]);
    setNewNote('');
  };

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Favoritos, monitoramento de séries e regras de alerta em memória de sessão (persistência real via FastAPI)" />

      <DataStateView isLoading={isLoading} error={error} isEmpty={false} onRetry={loadMonitoring}>
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <section className="xl:col-span-7 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Lista de Favoritos e Ativos
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Acompanhamento de spot, IV atual e IV Rank
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {watchlist.filter((w) => w.isFavorite).length} favoritos
              </span>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {watchlist.map((item) => (
                <div
                  key={item.ticker}
                  className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-white/[0.02]"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(item.ticker)}
                      aria-label={`Alternar favorito ${item.ticker}`}
                      className="mt-0.5 text-slate-400 hover:text-amber-500 cursor-pointer"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          item.isFavorite ? 'fill-amber-400 text-amber-400' : ''
                        }`}
                      />
                    </button>
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/ativos/${item.ticker}`)}
                        className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                      >
                        {item.ticker}{' '}
                        <span className="font-sans text-xs font-normal text-slate-500 dark:text-slate-400">
                          · {item.companyName}
                        </span>
                      </button>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{item.note}</p>
                    </div>
                  </div>

                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {formatBRL(item.spotPrice)}
                    </div>
                    <div className="text-[11px] flex items-center justify-end gap-2">
                      <span
                        className={
                          item.changePercent >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }
                      >
                        {formatPercent(item.changePercent)}
                      </span>
                      <span className="text-slate-500">IV {item.ivCurrent.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="xl:col-span-5 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Criar Regra de Alerta
              </h2>
            </div>

            <form onSubmit={handleCreateRule} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="al-ticker" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Ativo ou Série
                  </label>
                  <select
                    id="al-ticker"
                    value={newTicker}
                    onChange={(e) => setNewTicker(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {DEMO_ASSETS.map((a) => (
                      <option key={a.ticker} value={a.ticker}>
                        {a.ticker}
                      </option>
                    ))}
                    {monitoredOptions.map((o) => (
                      <option key={o.optionTicker} value={o.optionTicker}>
                        {o.optionTicker}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="al-cond" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Condição
                  </label>
                  <select
                    id="al-cond"
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value as AlertConditionType)}
                    className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {(Object.keys(CONDITION_LABELS) as AlertConditionType[]).map((key) => (
                      <option key={key} value={key}>
                        {CONDITION_LABELS[key].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="al-val" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Valor Gatilho ({CONDITION_LABELS[newCondition].unit})
                  </label>
                  <input
                    id="al-val"
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={newThreshold}
                    onChange={(e) => setNewThreshold(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label htmlFor="al-note" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Observação (Opcional)
                  </label>
                  <input
                    id="al-note"
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Ex: Avaliar rolagem"
                    className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Adicionar Alerta</span>
              </button>
            </form>
          </section>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Monitoramento de Opções
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                    <th className="py-3 px-4">Série</th>
                    <th className="py-3 px-4">Vencimento</th>
                    <th className="py-3 px-4 text-right">Strike</th>
                    <th className="py-3 px-4 text-right">Prêmio</th>
                    <th className="py-3 px-4 text-right">IV %</th>
                    <th className="py-3 px-4 text-right">Delta</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs font-mono tabular-nums">
                  {monitoredOptions.map((opt) => (
                    <tr key={opt.optionTicker} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100">
                        {opt.optionTicker}{' '}
                        <span
                          className={
                            opt.type === 'CALL'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {opt.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                        {formatDateBR(opt.expirationDate)} ({opt.daysToExpiration}d)
                      </td>
                      <td className="py-3 px-4 text-right text-slate-800 dark:text-slate-200">
                        {formatBRL(opt.strike)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-900 dark:text-slate-100">
                        {formatBRL(opt.premium)}
                      </td>
                      <td className="py-3 px-4 text-right text-blue-600 dark:text-blue-300">
                        {opt.impliedVolatility.toFixed(1)}%
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">
                        {opt.delta.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08]">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Regras Ativas (Preço, Volatilidade e Vencimento)
              </h2>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
              {alertRules.map((rule) => (
                <div key={rule.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {rule.targetTicker}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500">·</span>
                      <span className="text-blue-600 dark:text-blue-300">
                        {CONDITION_LABELS[rule.conditionType].label} {rule.thresholdValue} {rule.unit}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {rule.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleAlertActive(rule.id)}
                      className={`px-2.5 py-1 rounded text-[11px] font-medium cursor-pointer ${
                        rule.active
                          ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/[0.08]'
                      }`}
                    >
                      {rule.active ? 'Ativo' : 'Pausado'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteAlert(rule.id)}
                      aria-label="Excluir alerta"
                      className="p-1.5 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Histórico de Notificações
            </h2>
          </div>
          <div className="divide-y divide-slate-200 dark:divide-white/[0.06]">
            {notifications.map((n) => (
              <div key={n.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {n.ticker}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500">·</span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono">
                      {formatDateTimeBR(n.timestamp)}
                    </span>
                    {!n.read && (
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">· Não lida</span>
                    )}
                  </div>
                  <div className="text-xs font-medium text-slate-900 dark:text-slate-100 mt-1">{n.title}</div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
                  >
                    Marcar como lida
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </DataStateView>
    </div>
  );
};
