import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bot,
  CheckSquare,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Square,
  Star,
} from 'lucide-react';
import { DEMO_B3_UNIVERSE } from '../../data/demoExtendedData';
import { fetchB3Universe } from '../../services/universeService';
import { B3UniverseAsset } from '../../types/universe';
import { formatBRL, formatCompactCurrency, formatDateBR, formatPercent } from '../../utils/formatters';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { SyncStatusBar } from '../common/SyncStatusBar';

const FAVORITES_KEY = 'b3_opcoes_pro_favorites_v1';

export const AssetTrackerPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';

  const [query, setQuery] = useState(initialQuery);
  const [sector, setSector] = useState('ALL');
  const [onlyOptions, setOnlyOptions] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [minLiquidity, setMinLiquidity] = useState(0);
  const [minIv, setMinIv] = useState(0);
  const [sortBy, setSortBy] = useState<'liquidityScore' | 'ivCurrent' | 'volumeFinancial' | 'dividendYield' | 'changePercent'>('liquidityScore');
  const [page, setPage] = useState(1);

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_KEY);
      return raw ? JSON.parse(raw) : ['PETR4', 'VALE3', 'BOVA11'];
    } catch {
      return ['PETR4', 'VALE3', 'BOVA11'];
    }
  });

  const [selectedTickers, setSelectedTickers] = useState<string[]>([]);
  const [items, setItems] = useState<B3UniverseAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncMeta, setSyncMeta] = useState({ sourceLabel: 'Base Demonstrativa Local', isDemonstrative: true, fetchedAt: '' });

  const sectors = useMemo(
    () => Array.from(new Set(DEMO_B3_UNIVERSE.map((a) => a.sector))).sort(),
    []
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore storage quota errors
    }
  }, [favorites]);

  const loadAssets = async () => {
    setIsLoading(true);
    setError(null);
    const res = await fetchB3Universe({
      query,
      sector,
      onlyWithOptions: onlyOptions,
      onlyFavorites,
      favoriteTickers: favorites,
      minLiquidity,
      minIv,
      sortBy,
      page,
      pageSize: 8,
    });
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao carregar rastreador de ativos.');
    } else {
      setItems(res.data.items);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages);
      setSyncMeta({
        sourceLabel: res.sourceLabel,
        isDemonstrative: res.isDemonstrative,
        fetchedAt: res.fetchedAt,
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadAssets();
  }, [query, sector, onlyOptions, onlyFavorites, minLiquidity, minIv, sortBy, page, favorites]);

  const toggleFavorite = (ticker: string) => {
    setFavorites((prev) =>
      prev.includes(ticker) ? prev.filter((t) => t !== ticker) : [...prev, ticker]
    );
  };

  const toggleSelect = (ticker: string) => {
    setSelectedTickers((prev) =>
      prev.includes(ticker) ? prev.filter((t) => t !== ticker) : [...prev, ticker]
    );
  };

  const resetFilters = () => {
    setQuery('');
    setSector('ALL');
    setOnlyOptions(false);
    setOnlyFavorites(false);
    setMinLiquidity(0);
    setMinIv(0);
    setSortBy('liquidityScore');
    setPage(1);
  };

  const sendSelectedToJarbas = () => {
    if (selectedTickers.length === 0) return;
    navigate(`/jarbas?tickers=${encodeURIComponent(selectedTickers.join(','))}`);
  };

  return (
    <div className="space-y-5">
      <DemoDataBanner scopeLabel="Rastreador inteligente de ativos B3 com filtros combináveis, favoritos e seleção múltipla" />

      <SyncStatusBar
        sourceLabel={syncMeta.sourceLabel}
        isDemonstrative={syncMeta.isDemonstrative}
        lastSyncedAt={syncMeta.fetchedAt}
        isRefreshing={isLoading}
        onRefresh={loadAssets}
      />

      {/* Filter Panel */}
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Filtros Inteligentes de Triagem
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setOnlyFavorites((v) => !v);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                onlyFavorites
                  ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300'
                  : 'border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${onlyFavorites ? 'fill-amber-400 text-amber-500' : ''}`} />
              <span>Favoritos ({favorites.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOnlyOptions((v) => !v);
                setPage(1);
              }}
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                onlyOptions
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'border-slate-200 dark:border-white/[0.1] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
              }`}
            >
              Somente com Opções
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Limpar</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="lg:col-span-2">
            <label htmlFor="tracker-search" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Pesquisa de ticker, empresa ou setor
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="tracker-search"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Ex: PETR4, PRIO3, Financeiro..."
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="tracker-sector" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Setor B3
            </label>
            <select
              id="tracker-sector"
              value={sector}
              onChange={(e) => {
                setSector(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="ALL">Todos os setores</option>
              {sectors.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="tracker-sort" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Ordenar por
            </label>
            <select
              id="tracker-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
            >
              <option value="liquidityScore">Maior liquidez</option>
              <option value="volumeFinancial">Maior volume financeiro</option>
              <option value="ivCurrent">Maior volatilidade (IV)</option>
              <option value="dividendYield">Maior Dividend Yield</option>
              <option value="changePercent">Maior variação diária</option>
            </select>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span>Liquidez / IV mín.</span>
              <span className="font-mono text-slate-800 dark:text-slate-200">
                {minLiquidity} · {minIv}%
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="range"
                min={0}
                max={90}
                step={5}
                value={minLiquidity}
                aria-label="Liquidez mínima"
                onChange={(e) => {
                  setMinLiquidity(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <input
                type="range"
                min={0}
                max={35}
                step={2}
                value={minIv}
                aria-label="Volatilidade implícita mínima"
                onChange={(e) => {
                  setMinIv(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Multi-selection action bar */}
      {selectedTickers.length > 0 && (
        <div className="rounded-xl border border-blue-300 dark:border-blue-500/35 bg-blue-50/90 dark:bg-blue-600/15 backdrop-blur-md px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-blue-950 dark:text-blue-200">
            <strong className="font-mono">{selectedTickers.length}</strong>{' '}
            {selectedTickers.length === 1 ? 'ativo selecionado' : 'ativos selecionados'}:{' '}
            <span className="font-mono font-semibold">{selectedTickers.join(', ')}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTickers([])}
              className="rounded-lg border border-blue-300 dark:border-blue-500/30 px-3 py-1.5 text-xs font-medium text-blue-800 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-blue-500/20 cursor-pointer"
            >
              Desmarcar
            </button>
            <button
              type="button"
              onClick={sendSelectedToJarbas}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Solicitar Análise do Jarbas</span>
            </button>
          </div>
        </div>
      )}

      {/* Results Table & Mobile Cards */}
      <DataStateView
        isLoading={isLoading}
        error={error}
        isEmpty={items.length === 0}
        emptyTitle="Nenhum ativo encontrado com estes filtros"
        emptyDescription="Reduza o filtro de liquidez, volatilidade ou limpe a busca de ticker."
        emptyActionLabel="Resetar filtros"
        onEmptyAction={resetFilters}
        onRetry={loadAssets}
      >
        <div className="hidden lg:block rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                  <th className="py-3 px-3 w-10 text-center">Sel.</th>
                  <th className="py-3 px-2 w-10 text-center">Fav.</th>
                  <th className="py-3 px-3">Ativo / Setor</th>
                  <th className="py-3 px-3 text-right">Cotação</th>
                  <th className="py-3 px-3 text-right">Volume Dia</th>
                  <th className="py-3 px-3 text-right">Liquidez</th>
                  <th className="py-3 px-3 text-right">IV / Rank</th>
                  <th className="py-3 px-3 text-right">Opções / Venc.</th>
                  <th className="py-3 px-3 text-right">DY 12m</th>
                  <th className="py-3 px-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs">
                {items.map((asset) => {
                  const isFav = favorites.includes(asset.ticker);
                  const isSel = selectedTickers.includes(asset.ticker);
                  return (
                    <tr key={asset.ticker} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleSelect(asset.ticker)}
                          aria-label={`Selecionar ${asset.ticker}`}
                          className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                        >
                          {isSel ? (
                            <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                      <td className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => toggleFavorite(asset.ticker)}
                          aria-label={`Favoritar ${asset.ticker}`}
                          className="text-slate-400 hover:text-amber-500 cursor-pointer"
                        >
                          <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/ativos/${asset.ticker}`)}
                            className="font-mono font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                          >
                            {asset.ticker}
                          </button>
                          <span className="text-slate-600 dark:text-slate-300 truncate max-w-[160px]">
                            {asset.companyName}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">{asset.sector}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatBRL(asset.spotPrice)}
                        </div>
                        <div
                          className={`text-[11px] ${
                            asset.changePercent >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {formatPercent(asset.changePercent)}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                        {formatCompactCurrency(asset.volumeFinancial)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                        {asset.liquidityScore}/100
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-blue-600 dark:text-blue-300">{asset.ivCurrent.toFixed(1)}%</div>
                        <div className="text-[11px] text-slate-500">Rank {asset.ivRank}</div>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        {asset.hasOptions ? (
                          <div>
                            <div className="font-mono text-emerald-600 dark:text-emerald-400 font-medium">
                              {asset.optionsCount} séries
                            </div>
                            <div className="text-[11px] font-mono text-slate-500">
                              Próx. {formatDateBR(asset.availableExpirations[0])}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-500">Sem cadeia líquida</span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {asset.fundamental.dividendYield12m.toFixed(1)}%
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigate(`/ativos/${asset.ticker}`)}
                            className="rounded-md border border-slate-200 dark:border-white/[0.1] px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] cursor-pointer"
                          >
                            Ficha
                          </button>
                          <button
                            type="button"
                            onClick={() => navigate(`/jarbas?tickers=${asset.ticker}`)}
                            className="rounded-md bg-blue-50 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/30 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/30 cursor-pointer"
                          >
                            Jarbas
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="lg:hidden space-y-3">
          {items.map((asset) => {
            const isFav = favorites.includes(asset.ticker);
            const isSel = selectedTickers.includes(asset.ticker);
            return (
              <div
                key={asset.ticker}
                className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSelect(asset.ticker)}
                      aria-label={`Selecionar ${asset.ticker}`}
                      className="mt-0.5 text-slate-400 cursor-pointer"
                    >
                      {isSel ? (
                        <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(asset.ticker)}
                      aria-label={`Favoritar ${asset.ticker}`}
                      className="mt-0.5 text-slate-400 cursor-pointer"
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                    </button>
                    <div className="min-w-0">
                      <div className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {asset.ticker}{' '}
                        <span className="font-sans text-xs font-normal text-slate-500 dark:text-slate-400">
                          · {asset.companyName}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">{asset.sector}</div>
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
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/80 dark:border-white/[0.06] text-xs font-mono tabular-nums">
                  <div>
                    <div className="text-[10px] text-slate-500 font-sans">Liquidez</div>
                    <div className="text-slate-800 dark:text-slate-200">{asset.liquidityScore}/100</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 font-sans">IV / Rank</div>
                    <div className="text-blue-600 dark:text-blue-300">
                      {asset.ivCurrent.toFixed(1)}% ({asset.ivRank})
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-500 font-sans">Opções</div>
                    <div className="text-slate-800 dark:text-slate-200">
                      {asset.hasOptions ? `${asset.optionsCount} séries` : 'Não'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => navigate(`/jarbas?tickers=${asset.ticker}`)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>Analisar no Jarbas</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/ativos/${asset.ticker}`)}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <span>Ficha Detalhada</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 pt-1">
          <span>
            Mostrando <strong className="font-mono">{items.length}</strong> de{' '}
            <strong className="font-mono">{total}</strong> ativos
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
            <span className="font-mono">
              Página {page} / {totalPages}
            </span>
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
