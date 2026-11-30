import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { DEMO_ASSETS } from '../../data/demoMarketData';
import { fetchAssetDetail } from '../../services/marketService';
import { OptionContract, OptionType, UnderlyingAsset } from '../../types/market';
import { formatBRL, formatCompactCurrency, formatDateBR, formatPercent } from '../../utils/formatters';
import { CandlestickChart } from '../common/CandlestickChart';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { MetricCard } from '../common/MetricCard';

export const AssetAnalysisPage: React.FC = () => {
  const { ticker: paramTicker } = useParams<{ ticker?: string }>();
  const navigate = useNavigate();
  const activeTicker = (paramTicker ?? 'PETR4').toUpperCase();

  const [asset, setAsset] = useState<UnderlyingAsset | null>(null);
  const [optionChain, setOptionChain] = useState<OptionContract[]>([]);
  const [chainFilterType, setChainFilterType] = useState<'ALL' | OptionType>('ALL');
  const [chainExpiry, setChainExpiry] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAsset = async (t: string) => {
    setIsLoading(true);
    setError(null);
    const res = await fetchAssetDetail(t);
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao carregar dados do ativo.');
    } else {
      setAsset(res.data.asset);
      setOptionChain(res.data.optionChain);
      setChainExpiry('ALL');
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadAsset(activeTicker);
  }, [activeTicker]);

  const expirations = useMemo(() => {
    return Array.from(new Set(optionChain.map((o) => o.expirationDate))).sort();
  }, [optionChain]);

  const filteredChain = useMemo(() => {
    return optionChain.filter((o) => {
      if (chainFilterType !== 'ALL' && o.type !== chainFilterType) return false;
      if (chainExpiry !== 'ALL' && o.expirationDate !== chainExpiry) return false;
      return true;
    });
  }, [optionChain, chainFilterType, chainExpiry]);

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel={`Análise técnica, candles e cadeia de opções demonstrativa de ${activeTicker}`} />

      {/* Asset Navigation Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {DEMO_ASSETS.map((a) => {
          const selected = a.ticker === (asset?.ticker ?? activeTicker);
          return (
            <button
              key={a.ticker}
              type="button"
              onClick={() => navigate(`/ativos/${a.ticker}`)}
              className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold border transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                selected
                  ? 'bg-blue-50/90 dark:bg-blue-600/20 border-blue-400 dark:border-blue-500/45 text-blue-700 dark:text-blue-300 shadow-[0_2px_12px_-3px_rgba(37,99,235,0.28)]'
                  : 'module-glass border-slate-200/85 dark:border-white/[0.09] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:-translate-y-0.5'
              }`}
            >
              {a.ticker}{' '}
              <span
                className={
                  a.changePercent >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }
              >
                {formatPercent(a.changePercent)}
              </span>
            </button>
          );
        })}
      </div>

      <DataStateView isLoading={isLoading} error={error} isEmpty={!asset} onRetry={() => loadAsset(activeTicker)}>
        {asset && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <MetricCard
                label={`${asset.ticker} · ${asset.companyName}`}
                value={formatBRL(asset.spotPrice)}
                delta={formatPercent(asset.changePercent)}
                deltaTone={asset.changePercent >= 0 ? 'positive' : 'negative'}
                subtext={`Máx ${formatBRL(asset.dayHigh)} · Mín ${formatBRL(asset.dayLow)}`}
              />
              <MetricCard
                label="Volume Financeiro (Dia)"
                value={formatCompactCurrency(asset.volumeFinancial)}
                delta={`${asset.optionsCount} séries ativas`}
                deltaTone="info"
                subtext={asset.sector}
              />
              <MetricCard
                label="Volatilidade Implícita (IV)"
                value={`${asset.ivCurrent.toFixed(1)}%`}
                delta={`IV Rank ${asset.ivRank}`}
                deltaTone={asset.ivRank >= 50 ? 'warning' : 'neutral'}
                subtext={`HV 20d: ${asset.hv20.toFixed(1)}% · Percentil ${asset.technical.ivPercentile}`}
              />
              <MetricCard
                label="Indicadores Técnicos"
                value={`IFR ${asset.technical.rsi14.toFixed(1)}`}
                delta={`Viés: ${asset.technical.trendBias}`}
                deltaTone={
                  asset.technical.trendBias === 'Alta'
                    ? 'positive'
                    : asset.technical.trendBias === 'Baixa'
                    ? 'negative'
                    : 'neutral'
                }
                subtext={`MMS20 ${formatBRL(asset.technical.sma20)} · MMS50 ${formatBRL(asset.technical.sma50)}`}
              />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              <section className="xl:col-span-2 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Gráfico de Candles, Volume e Volatilidade ({asset.ticker})
                  </h2>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    30 pregões demonstrativos
                  </span>
                </div>
                <CandlestickChart candles={asset.candles} ticker={asset.ticker} />
              </section>

              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
                    Leitura Técnica e Volatilidade
                  </h2>
                  <dl className="divide-y divide-slate-200 dark:divide-white/[0.06] text-xs font-mono tabular-nums">
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400 font-sans">IFR (RSI 14)</dt>
                      <dd className="text-slate-900 dark:text-slate-100 font-semibold">
                        {asset.technical.rsi14.toFixed(1)}
                      </dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400 font-sans">Média Móvel Exp. (EMA 9)</dt>
                      <dd className="text-slate-900 dark:text-slate-100">{formatBRL(asset.technical.ema9)}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400 font-sans">Média Móvel Simples (SMA 20)</dt>
                      <dd className="text-slate-900 dark:text-slate-100">{formatBRL(asset.technical.sma20)}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400 font-sans">Média Móvel Simples (SMA 50)</dt>
                      <dd className="text-slate-900 dark:text-slate-100">{formatBRL(asset.technical.sma50)}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400 font-sans">ATR (14 períodos)</dt>
                      <dd className="text-slate-900 dark:text-slate-100">{formatBRL(asset.technical.atr14)}</dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400 font-sans">Volatilidade Histórica (20d)</dt>
                      <dd className="text-slate-900 dark:text-slate-100">{asset.technical.hv20.toFixed(1)}%</dd>
                    </div>
                    <div className="py-2.5 flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400 font-sans">IV Rank / Percentil</dt>
                      <dd className="text-blue-600 dark:text-blue-300">
                        {asset.technical.ivRank} / {asset.technical.ivPercentile}%
                      </dd>
                    </div>
                  </dl>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/laboratorio?ticker=${asset.ticker}`)}
                  className="mt-5 w-full rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  Montar Estratégia com {asset.ticker}
                </button>
              </section>
            </div>

            <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Cadeia de Opções — {asset.ticker}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Calls, Puts, Strikes, Open Interest e Gregas (dados demonstrativos)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08]">
                    {(['ALL', 'CALL', 'PUT'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setChainFilterType(t)}
                        className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          chainFilterType === t
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                        }`}
                      >
                        {t === 'ALL' ? 'Calls & Puts' : t === 'CALL' ? 'Calls' : 'Puts'}
                      </button>
                    ))}
                  </div>

                  <select
                    value={chainExpiry}
                    onChange={(e) => setChainExpiry(e.target.value)}
                    aria-label="Filtrar vencimento na cadeia de opções"
                    className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
                  >
                    <option value="ALL">Todos os vencimentos</option>
                    {expirations.map((exp) => (
                      <option key={exp} value={exp}>
                        {formatDateBR(exp)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredChain.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Nenhuma série encontrada para o filtro selecionado.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                        <th className="py-3 px-4">Série</th>
                        <th className="py-3 px-4">Tipo / Modelo</th>
                        <th className="py-3 px-4">Vencimento</th>
                        <th className="py-3 px-4 text-right">Strike</th>
                        <th className="py-3 px-4 text-right">Prêmio</th>
                        <th className="py-3 px-4 text-right">Compra / Venda</th>
                        <th className="py-3 px-4 text-right">Open Interest</th>
                        <th className="py-3 px-4 text-right">IV %</th>
                        <th className="py-3 px-4 text-right">Delta</th>
                        <th className="py-3 px-4 text-right">Theta</th>
                        <th className="py-3 px-4 text-right">Simulação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs font-mono tabular-nums">
                      {filteredChain.map((opt) => (
                        <tr key={opt.ticker} className="hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors">
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                            {opt.ticker}{' '}
                            <span className="text-[11px] font-normal text-slate-500">({opt.moneyness})</span>
                          </td>
                          <td className="py-3 px-4 font-sans whitespace-nowrap">
                            <span
                              className={`font-mono font-semibold ${
                                opt.type === 'CALL'
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}
                            >
                              {opt.type}
                            </span>
                            <span className="text-slate-500 ml-1.5">· {opt.style}</span>
                          </td>
                          <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {formatDateBR(opt.expirationDate)} ({opt.daysToExpiration}d)
                          </td>
                          <td className="py-3 px-4 text-right text-slate-900 dark:text-slate-100">
                            {formatBRL(opt.strike)}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-900 dark:text-slate-100 font-semibold">
                            {formatBRL(opt.premium)}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {opt.bid.toFixed(2)} / {opt.ask.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">
                            {opt.openInterest.toLocaleString('pt-BR')}
                          </td>
                          <td className="py-3 px-4 text-right text-blue-600 dark:text-blue-300">
                            {opt.impliedVolatility.toFixed(1)}%
                          </td>
                          <td className="py-3 px-4 text-right text-slate-800 dark:text-slate-200">
                            {opt.delta.toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-right text-rose-600 dark:text-rose-400">
                            {opt.theta.toFixed(3)}
                          </td>
                          <td className="py-3 px-4 text-right font-sans">
                            <button
                              type="button"
                              onClick={() =>
                                navigate(`/laboratorio?ticker=${asset.ticker}&option=${opt.ticker}`)
                              }
                              className="rounded-md bg-blue-50 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/30 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/30 cursor-pointer"
                            >
                              Lab
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
      </DataStateView>
    </div>
  );
};
