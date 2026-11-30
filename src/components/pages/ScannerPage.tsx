import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  fetchScannerOpportunities,
  filterAndSortOpportunities,
} from '../../services/scannerService';
import { ScannerFilters, ScannerOpportunity, ScannerSortKey } from '../../types/scanner';
import { formatBRL, formatCompactCurrency, formatDateBR, formatPercent } from '../../utils/formatters';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { SyncStatusBar } from '../common/SyncStatusBar';

const INITIAL_FILTERS: ScannerFilters = {
  tickerQuery: '',
  optionType: 'ALL',
  expirationDate: 'ALL',
  riskLevel: 'ALL',
  minLiquidity: 0,
  minProbability: 0,
  minRoi: 0,
  maxVolatility: 80,
  sortBy: 'potentialRoi',
};

const SORT_OPTIONS: Array<{ value: ScannerSortKey; label: string }> = [
  { value: 'potentialRoi', label: 'Maior ROI potencial' },
  { value: 'riskRewardRatio', label: 'Melhor relação risco/retorno' },
  { value: 'liquidityScore', label: 'Maior liquidez' },
  { value: 'estimatedProbability', label: 'Maior probabilidade estimada' },
  { value: 'riskScore', label: 'Menor exposição ao risco' },
];

export const ScannerPage: React.FC = () => {
  const navigate = useNavigate();
  const [opportunities, setOpportunities] = useState<ScannerOpportunity[]>([]);
  const [filters, setFilters] = useState<ScannerFilters>(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncMeta, setSyncMeta] = useState({
    sourceLabel: 'Scanner Demonstrativo B3',
    isDemonstrative: true,
    fetchedAt: '',
  });

  const loadScanner = async () => {
    setIsLoading(true);
    setError(null);
    const res = await fetchScannerOpportunities();
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao carregar scanner.');
    } else {
      setOpportunities(res.data);
      setSyncMeta({
        sourceLabel: res.sourceLabel,
        isDemonstrative: res.isDemonstrative,
        fetchedAt: res.fetchedAt,
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadScanner();
  }, []);

  const expirations = useMemo(() => {
    const unique = Array.from(new Set(opportunities.map((o) => o.expirationDate)));
    return unique.sort();
  }, [opportunities]);

  const rankedResults = useMemo(
    () => filterAndSortOpportunities(opportunities, filters),
    [opportunities, filters]
  );

  const totalPages = Math.max(1, Math.ceil(rankedResults.length / pageSize));
  const pagedResults = useMemo(
    () => rankedResults.slice((page - 1) * pageSize, page * pageSize),
    [rankedResults, page]
  );

  const updateFilter = <K extends keyof ScannerFilters>(key: K, value: ScannerFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Scanner demonstrativo de séries de opções B3 com filtros combináveis e ordenação" />

      <SyncStatusBar
        sourceLabel={syncMeta.sourceLabel}
        isDemonstrative={syncMeta.isDemonstrative}
        lastSyncedAt={syncMeta.fetchedAt}
        isRefreshing={isLoading}
        onRefresh={loadScanner}
      />

      {/* Filters & Sorting Bar */}
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Filtros Combináveis e Ordenação
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setFilters(INITIAL_FILTERS)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpar filtros</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label htmlFor="scanner-search" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Pesquisa por ticker ou estratégia
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="scanner-search"
                type="text"
                value={filters.tickerQuery}
                onChange={(e) => updateFilter('tickerQuery', e.target.value)}
                placeholder="Ex: PETR4, PETRL385, Trava..."
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Tipo de Opção
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08]">
              {(['ALL', 'CALL', 'PUT'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateFilter('optionType', t)}
                  className={`py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    filters.optionType === t
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {t === 'ALL' ? 'Todas' : t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="scanner-expiry" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Vencimento
            </label>
            <select
              id="scanner-expiry"
              value={filters.expirationDate}
              onChange={(e) => updateFilter('expirationDate', e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">Todos os vencimentos</option>
              {expirations.map((exp) => (
                <option key={exp} value={exp}>
                  {formatDateBR(exp)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="scanner-sort" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Ordenar ranking por
            </label>
            <select
              id="scanner-sort"
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value as ScannerSortKey)}
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-slate-200 dark:border-white/[0.06]">
          <div>
            <label htmlFor="scanner-risk" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Nível de Risco
            </label>
            <select
              id="scanner-risk"
              value={filters.riskLevel}
              onChange={(e) => updateFilter('riskLevel', e.target.value as ScannerFilters['riskLevel'])}
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="ALL">Todos os níveis</option>
              <option value="Baixo">Baixo</option>
              <option value="Moderado">Moderado</option>
              <option value="Elevado">Elevado</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              <span>Liquidez mínima</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">{filters.minLiquidity}/100</span>
            </div>
            <input
              type="range"
              min={0}
              max={95}
              step={5}
              value={filters.minLiquidity}
              onChange={(e) => updateFilter('minLiquidity', Number(e.target.value))}
              className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              <span>Probabilidade mínima</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">{filters.minProbability}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={75}
              step={5}
              value={filters.minProbability}
              onChange={(e) => updateFilter('minProbability', Number(e.target.value))}
              className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
            />
          </div>

          <div>
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
              <span>ROI mínimo (%)</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">{filters.minRoi}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={150}
              step={10}
              value={filters.minRoi}
              onChange={(e) => updateFilter('minRoi', Number(e.target.value))}
              className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
            />
          </div>
        </div>
      </section>

      {/* Results Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div>
          Exibindo <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">{rankedResults.length}</span> de{' '}
          <span className="font-mono">{opportunities.length}</span> oportunidades demonstrativas
        </div>
        <div>Classificação: Alta Seletividade · Equilibrada · Especulativa</div>
      </div>

      {/* Scanner Results */}
      <DataStateView
        isLoading={isLoading}
        error={error}
        isEmpty={rankedResults.length === 0}
        emptyTitle="Nenhuma oportunidade corresponde aos filtros"
        emptyDescription="Reduza os limites mínimos de liquidez, probabilidade ou ROI para visualizar mais séries."
        emptyActionLabel="Resetar filtros"
        onEmptyAction={() => setFilters(INITIAL_FILTERS)}
        onRetry={loadScanner}
      >
        {/* Desktop Data Grid */}
        <div className="hidden lg:block rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                  <th className="py-3 px-3">#</th>
                  <th className="py-3 px-3">Opção / Ativo</th>
                  <th className="py-3 px-3">Classificação / Estratégia</th>
                  <th className="py-3 px-3">Vencimento</th>
                  <th className="py-3 px-3 text-right">Strike</th>
                  <th className="py-3 px-3 text-right">Prêmio</th>
                  <th className="py-3 px-3 text-right">Vol / OI</th>
                  <th className="py-3 px-3 text-right">Liq.</th>
                  <th className="py-3 px-3 text-right">IV %</th>
                  <th className="py-3 px-3 text-right">Prob.</th>
                  <th className="py-3 px-3 text-right">ROI Pot.</th>
                  <th className="py-3 px-3 text-right">R/R</th>
                  <th className="py-3 px-3 text-right">Risco</th>
                  <th className="py-3 px-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs">
                {pagedResults.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {String(item.rankPosition).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          {item.optionTicker}
                        </span>
                        <span
                          className={`font-mono text-[11px] font-semibold ${
                            item.optionType === 'CALL'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {item.optionType}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        {item.underlyingTicker} · {formatBRL(item.underlyingSpot)} ({item.moneyness})
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div
                        className={`text-[11px] font-semibold ${
                          item.classificationTier === 'Alta Seletividade'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : item.classificationTier === 'Equilibrada'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {item.classificationTier}
                      </div>
                      <div className="text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                        {item.strategyHint}
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      <div>{formatDateBR(item.expirationDate)}</div>
                      <div className="text-[11px] text-slate-500">{item.daysToExpiration}d</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {formatBRL(item.strike)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {formatBRL(item.premium)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      <div>{formatCompactCurrency(item.volumeFinancial)}</div>
                      <div className="text-[11px] text-slate-500">
                        OI {item.openInterest.toLocaleString('pt-BR')}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {item.liquidityScore}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-blue-600 dark:text-blue-300">
                      {item.impliedVolatility.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {item.estimatedProbability.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatPercent(item.potentialRoi, true, 1)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {item.riskRewardRatio.toFixed(2)}:1
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div
                        className={`font-medium ${
                          item.riskLevel === 'Baixo'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : item.riskLevel === 'Moderado'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {item.riskLevel}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500">
                        {formatBRL(item.maxRiskPerContract)}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => navigate(`/ativos/${item.underlyingTicker}`)}
                          className="rounded-md border border-slate-200 dark:border-white/[0.1] px-2 py-1 text-[11px] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                        >
                          Ativo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/laboratorio?ticker=${item.underlyingTicker}&option=${item.optionTicker}`)
                          }
                          className="rounded-md bg-blue-50 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/30 px-2 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/30 cursor-pointer"
                        >
                          Simular
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card List */}
        <div className="lg:hidden space-y-3">
          {pagedResults.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono text-slate-500">#{item.rankPosition}</span>
                    <span className="font-mono font-semibold text-sm text-slate-900 dark:text-slate-100">
                      {item.optionTicker}
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        item.optionType === 'CALL'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {item.optionType}
                    </span>
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {item.underlyingTicker} · {item.strategyHint}
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatPercent(item.potentialRoi, true, 1)}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">ROI Pot.</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 dark:border-white/[0.06] text-xs font-mono tabular-nums">
                <div>
                  <div className="text-[10px] text-slate-500">Strike</div>
                  <div className="text-slate-800 dark:text-slate-200">{formatBRL(item.strike)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Prêmio</div>
                  <div className="text-slate-800 dark:text-slate-200">{formatBRL(item.premium)}</div>
                </div>
                <div>
                  <div className="text-[10px] text-slate-500">Prob. / Risco</div>
                  <div className="text-slate-800 dark:text-slate-200">
                    {item.estimatedProbability.toFixed(0)}% · {item.riskLevel}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/[0.06]">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Venc. {formatDateBR(item.expirationDate)} · Liq. {item.liquidityScore}/100
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/ativos/${item.underlyingTicker}`)}
                    className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Ativo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/laboratorio?ticker=${item.underlyingTicker}&option=${item.optionTicker}`)
                    }
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    Simular
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
          <span>
            Página <strong className="font-mono">{page}</strong> de{' '}
            <strong className="font-mono">{totalPages}</strong> ({rankedResults.length} séries)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3 py-1.5 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
            >
              Próxima
            </button>
          </div>
        </div>
      </DataStateView>
    </div>
  );
};
