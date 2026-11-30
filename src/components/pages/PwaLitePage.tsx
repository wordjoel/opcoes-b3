import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Bell,
  Calculator,
  Maximize2,
  Radar,
  Search,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import {
  DEMO_ALERT_RULES,
  DEMO_ASSETS,
  DEMO_INDICATORS,
  DEMO_NOTIFICATIONS,
  DEMO_OPPORTUNITIES,
} from '../../data/demoMarketData';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { filterAndSortOpportunities } from '../../services/scannerService';
import { OptionType } from '../../types/market';
import { StrategyLeg } from '../../types/strategy';
import {
  buildPayoffCurve,
  calculateBlackScholes,
  computeStrategyMetrics,
} from '../../utils/blackScholes';
import { formatBRL, formatDateBR, formatPercent } from '../../utils/formatters';
import { MarketCenterBackdrop } from '../common/MarketCenterBackdrop';
import { OfflineIndicator } from '../common/OfflineIndicator';
import { PWAInstallButton } from '../common/PWAInstallButton';
import { ThemeToggle } from '../common/ThemeToggle';

type LiteTab = 'resumo' | 'scanner' | 'payoff' | 'alertas';

export const PwaLitePage: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<LiteTab>('resumo');

  const [query, setQuery] = useState('');
  const [optType, setOptType] = useState<'ALL' | OptionType>('ALL');
  const [sortBy, setSortBy] = useState<'potentialRoi' | 'liquidityScore' | 'estimatedProbability'>(
    'potentialRoi'
  );

  const [simTicker, setSimTicker] = useState('PETR4');
  const [simStrategy, setSimStrategy] = useState<'long_call' | 'long_put' | 'bull_call' | 'covered_call'>(
    'bull_call'
  );
  const [strikeOffsetPct, setStrikeOffsetPct] = useState(0);
  const [simDte, setSimDte] = useState(18);

  const compactOpportunities = useMemo(
    () =>
      filterAndSortOpportunities(DEMO_OPPORTUNITIES, {
        tickerQuery: query,
        optionType: optType,
        expirationDate: 'ALL',
        riskLevel: 'ALL',
        minLiquidity: 0,
        minProbability: 0,
        minRoi: 0,
        maxVolatility: 100,
        sortBy,
      }),
    [query, optType, sortBy]
  );

  const simAsset = useMemo(
    () => DEMO_ASSETS.find((a) => a.ticker === simTicker) ?? DEMO_ASSETS[0],
    [simTicker]
  );

  const simData = useMemo(() => {
    const spot = simAsset.spotPrice;
    const iv = simAsset.ivCurrent;
    const baseStrike = Number((Math.round(spot * (1 + strikeOffsetPct / 100) * 2) / 2).toFixed(2));
    const upperStrike = Number((Math.round(baseStrike * 1.05 * 2) / 2).toFixed(2));

    const bsmCallLow = calculateBlackScholes(spot, baseStrike, simDte, iv, 11.75, 'CALL');
    const bsmCallHigh = calculateBlackScholes(spot, upperStrike, simDte, iv, 11.75, 'CALL');
    const bsmPut = calculateBlackScholes(spot, baseStrike, simDte, iv, 11.75, 'PUT');

    let legs: StrategyLeg[] = [];
    if (simStrategy === 'long_call') {
      legs = [
        {
          id: 'lc-1',
          optionTicker: `${simTicker}C`,
          side: 'COMPRA',
          type: 'CALL',
          strike: baseStrike,
          premium: Number(Math.max(0.05, bsmCallLow.price).toFixed(2)),
          quantity: 100,
          daysToExpiration: simDte,
          impliedVolatility: iv,
        },
      ];
    } else if (simStrategy === 'long_put') {
      legs = [
        {
          id: 'lp-1',
          optionTicker: `${simTicker}P`,
          side: 'COMPRA',
          type: 'PUT',
          strike: baseStrike,
          premium: Number(Math.max(0.05, bsmPut.price).toFixed(2)),
          quantity: 100,
          daysToExpiration: simDte,
          impliedVolatility: iv,
        },
      ];
    } else if (simStrategy === 'covered_call') {
      legs = [
        {
          id: 'cc-1',
          optionTicker: simTicker,
          side: 'COMPRA',
          type: 'ATIVO',
          strike: spot,
          premium: spot,
          quantity: 100,
          daysToExpiration: simDte,
          impliedVolatility: iv,
        },
        {
          id: 'cc-2',
          optionTicker: `${simTicker}C`,
          side: 'VENDA',
          type: 'CALL',
          strike: upperStrike,
          premium: Number(Math.max(0.05, bsmCallHigh.price).toFixed(2)),
          quantity: 100,
          daysToExpiration: simDte,
          impliedVolatility: iv,
        },
      ];
    } else {
      legs = [
        {
          id: 'bc-1',
          optionTicker: `${simTicker}C1`,
          side: 'COMPRA',
          type: 'CALL',
          strike: baseStrike,
          premium: Number(Math.max(0.05, bsmCallLow.price).toFixed(2)),
          quantity: 100,
          daysToExpiration: simDte,
          impliedVolatility: iv,
        },
        {
          id: 'bc-2',
          optionTicker: `${simTicker}C2`,
          side: 'VENDA',
          type: 'CALL',
          strike: upperStrike,
          premium: Number(Math.max(0.05, bsmCallHigh.price).toFixed(2)),
          quantity: 100,
          daysToExpiration: simDte,
          impliedVolatility: iv,
        },
      ];
    }

    const curve = buildPayoffCurve(legs, spot, 11.75);
    const metrics = computeStrategyMetrics(legs, spot, 11.75);
    return { spot, legs, curve, metrics, baseStrike, upperStrike };
  }, [simAsset, simTicker, simStrategy, strikeOffsetPct, simDte]);

  const svgPayoff = useMemo(() => {
    const pts = simData.curve;
    const w = 320;
    const h = 140;
    if (pts.length === 0) {
      return { polyline: '', zeroY: 70, spotX: 160, w, h, minS: 0, maxS: 0 };
    }
    const pad = 12;
    const minPnl = Math.min(...pts.map((p) => p.expirationPnl), -10);
    const maxPnl = Math.max(...pts.map((p) => p.expirationPnl), 10);
    const span = Math.max(1, maxPnl - minPnl);
    const minS = pts[0].spotPrice;
    const maxS = pts[pts.length - 1].spotPrice;
    const sSpan = Math.max(0.1, maxS - minS);

    const mapX = (s: number) => pad + ((s - minS) / sSpan) * (w - pad * 2);
    const mapY = (v: number) => pad + ((maxPnl - v) / span) * (h - pad * 2);

    const polyline = pts
      .map((p) => `${mapX(p.spotPrice).toFixed(1)},${mapY(p.expirationPnl).toFixed(1)}`)
      .join(' ');
    const zeroY = mapY(0);
    const spotX = mapX(simData.spot);
    return { polyline, zeroY, spotX, w, h, minS, maxS };
  }, [simData]);

  return (
    <div className="relative min-h-dvh bg-slate-50 dark:bg-[#0A0E17] text-slate-900 dark:text-slate-100 flex flex-col items-center transition-colors duration-150">
      <MarketCenterBackdrop variant="lite" />
      <div className="relative z-10 w-full max-w-xl min-h-dvh flex flex-col border-x border-slate-200/80 dark:border-white/[0.08] bg-transparent">
        {/* Lean App Header */}
        <header className="sticky top-0 z-30 h-14 px-4 bg-white/80 dark:bg-[#0D1322]/78 backdrop-blur-md border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap">
              B3 Opções
            </span>
            <span className="text-xs text-blue-600 dark:text-blue-400 font-medium whitespace-nowrap">
              · Enxuta
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium ${
                isOnline ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
              }`}
            >
              {isOnline ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            </span>
            <ThemeToggle compact />
            <PWAInstallButton variant="header" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#111827] px-2.5 py-1.5 text-[11px] font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] whitespace-nowrap"
            >
              <Maximize2 className="w-3 h-3 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <span>Completa</span>
            </Link>
          </div>
        </header>

        {/* Subtle demonstrative mode strip */}
        <div className="px-4 py-2 bg-amber-50/85 dark:bg-amber-500/[0.08] backdrop-blur-md border-b border-amber-200/80 dark:border-amber-500/20 text-[11px] text-amber-900 dark:text-amber-200/90 flex items-center justify-between gap-2">
          <span>Modo PWA Enxuto · Dados demonstrativos (não tempo real B3)</span>
          <span className="font-mono text-amber-700 dark:text-amber-300 shrink-0">Análise</span>
        </div>

        <main className="flex-1 p-4 pb-20 space-y-4">
          {activeTab === 'resumo' && (
            <div key="resumo" className="module-enter space-y-4">
              <div className="grid grid-cols-2 gap-2.5">
                {DEMO_INDICATORS.map((ind) => (
                  <div
                    key={ind.id}
                    className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-3"
                  >
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {ind.symbol}
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-1 font-mono tabular-nums">
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {ind.unit === 'pts'
                          ? ind.value.toLocaleString('pt-BR')
                          : ind.unit === 'BRL'
                          ? formatBRL(ind.value)
                          : `${ind.value.toFixed(2)}%`}
                      </span>
                      {ind.changePercent !== 0 && (
                        <span
                          className={`text-[11px] ${
                            ind.changePercent > 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {formatPercent(ind.changePercent)}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Ativos B3</h2>
                  <span className="text-[11px] text-slate-500">Toque para simular payoff</span>
                </div>
                <div className="divide-y divide-slate-200/80 dark:divide-white/[0.05]">
                  {DEMO_ASSETS.slice(0, 5).map((asset) => (
                    <button
                      key={asset.ticker}
                      type="button"
                      onClick={() => {
                        setSimTicker(asset.ticker);
                        setActiveTab('payoff');
                      }}
                      className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
                    >
                      <div>
                        <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {asset.ticker}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          IV {asset.ivCurrent.toFixed(1)}% · Rank {asset.ivRank}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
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
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Destaques do Scanner
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scanner')}
                    className="text-[11px] font-medium text-blue-600 dark:text-blue-400 cursor-pointer"
                  >
                    Ver todas
                  </button>
                </div>
                <div className="divide-y divide-slate-200/80 dark:divide-white/[0.05]">
                  {DEMO_OPPORTUNITIES.slice(0, 3).map((opp) => (
                    <div key={opp.id} className="px-4 py-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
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
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {opp.underlyingTicker} · Strike {formatBRL(opp.strike)}
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums shrink-0">
                        <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                          {formatPercent(opp.potentialRoi, true, 1)}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Prob. {opp.estimatedProbability.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'scanner' && (
            <div key="scanner" className="module-enter space-y-3">
              <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-3.5 space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar ticker (PETR4, BOVA11...)"
                    className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] pl-8 pr-3 py-2 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08] flex-1">
                    {(['ALL', 'CALL', 'PUT'] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setOptType(t)}
                        className={`py-1 rounded text-[11px] font-medium cursor-pointer ${
                          optType === t
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {t === 'ALL' ? 'Todas' : t}
                      </button>
                    ))}
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    aria-label="Ordenar oportunidades"
                    className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-1.5 text-[11px] text-slate-800 dark:text-slate-200"
                  >
                    <option value="potentialRoi">Maior ROI</option>
                    <option value="liquidityScore">Maior Liquidez</option>
                    <option value="estimatedProbability">Maior Prob.</option>
                  </select>
                </div>
              </div>

              {compactOpportunities.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-semibold text-slate-900 dark:text-slate-100">
                        #{item.rankPosition} · {item.optionTicker}{' '}
                        <span
                          className={
                            item.optionType === 'CALL'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {item.optionType}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.underlyingTicker} · {item.strategyHint}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums">
                      <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatPercent(item.potentialRoi, true, 1)}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        R/R {item.riskRewardRatio.toFixed(2)}:1
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-white/[0.06] text-[11px] font-mono text-slate-700 dark:text-slate-300">
                    <span>
                      K {formatBRL(item.strike)} · P {formatBRL(item.premium)} · {formatDateBR(item.expirationDate)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSimTicker(item.underlyingTicker);
                        setActiveTab('payoff');
                      }}
                      className="font-sans text-blue-600 dark:text-blue-400 font-semibold cursor-pointer"
                    >
                      Simular →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'payoff' && (
            <div key="payoff" className="module-enter space-y-4">
              <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="lite-ticker" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Ativo ({formatBRL(simAsset.spotPrice)})
                    </label>
                    <select
                      id="lite-ticker"
                      value={simTicker}
                      onChange={(e) => setSimTicker(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                    >
                      {DEMO_ASSETS.map((a) => (
                        <option key={a.ticker} value={a.ticker}>
                          {a.ticker}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="lite-strat" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      Estratégia Rápida
                    </label>
                    <select
                      id="lite-strat"
                      value={simStrategy}
                      onChange={(e) => setSimStrategy(e.target.value as typeof simStrategy)}
                      className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                    >
                      <option value="bull_call">Trava de Alta (Call)</option>
                      <option value="covered_call">Venda Coberta</option>
                      <option value="long_call">Compra de Call</option>
                      <option value="long_put">Compra de Put</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Strike Base</span>
                      <span className="font-mono text-slate-900 dark:text-slate-200">
                        {formatBRL(simData.baseStrike)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-10}
                      max={10}
                      step={1}
                      value={strikeOffsetPct}
                      onChange={(e) => setStrikeOffsetPct(Number(e.target.value))}
                      className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                      <span>Vencimento</span>
                      <span className="font-mono text-slate-900 dark:text-slate-200">{simDte} dias</span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={60}
                      step={1}
                      value={simDte}
                      onChange={(e) => setSimDte(Number(e.target.value))}
                      className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    Curva de Payoff (100 ações)
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    IV {simAsset.ivCurrent.toFixed(1)}%
                  </span>
                </div>
                <svg
                  viewBox={`0 0 ${svgPayoff.w} ${svgPayoff.h}`}
                  className="w-full h-36 rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.06]"
                  role="img"
                  aria-label="Gráfico compacto de payoff"
                >
                  <line
                    x1={12}
                    x2={svgPayoff.w - 12}
                    y1={svgPayoff.zeroY}
                    y2={svgPayoff.zeroY}
                    stroke={isDark ? '#475569' : '#94A3B8'}
                    strokeDasharray="3 3"
                  />
                  <line
                    x1={svgPayoff.spotX}
                    x2={svgPayoff.spotX}
                    y1={8}
                    y2={svgPayoff.h - 8}
                    stroke="#3B82F6"
                    strokeDasharray="3 3"
                  />
                  <polyline
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.2"
                    points={svgPayoff.polyline}
                  />
                </svg>

                <div className="grid grid-cols-3 gap-2 pt-1 text-xs font-mono tabular-nums">
                  <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-transparent p-2.5">
                    <div className="text-[10px] font-sans text-slate-500 dark:text-slate-400">Ganho Máx.</div>
                    <div className="text-emerald-600 dark:text-emerald-400 font-semibold mt-0.5">
                      {simData.metrics.maxGain === 'Ilimitado'
                        ? 'Ilimitado'
                        : formatBRL(simData.metrics.maxGain)}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-transparent p-2.5">
                    <div className="text-[10px] font-sans text-slate-500 dark:text-slate-400">Perda Máx.</div>
                    <div className="text-rose-600 dark:text-rose-400 font-semibold mt-0.5">
                      {simData.metrics.maxLoss === 'Ilimitada'
                        ? 'Ilimitada'
                        : formatBRL(Math.abs(simData.metrics.maxLoss))}
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-transparent p-2.5">
                    <div className="text-[10px] font-sans text-slate-500 dark:text-slate-400">Break-even</div>
                    <div className="text-amber-600 dark:text-amber-300 font-semibold mt-0.5 truncate">
                      {simData.metrics.breakEvens.length > 0
                        ? formatBRL(simData.metrics.breakEvens[0])
                        : '-'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'alertas' && (
            <div key="alertas" className="module-enter space-y-4">
              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-200 dark:border-white/[0.06] flex items-center justify-between">
                  <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Notificações Recentes
                  </h2>
                  <Link to="/monitoramento" className="text-[11px] text-blue-600 dark:text-blue-400">
                    Gerenciar regras
                  </Link>
                </div>
                <div className="divide-y divide-slate-200/80 dark:divide-white/[0.05]">
                  {DEMO_NOTIFICATIONS.map((n) => (
                    <div key={n.id} className="p-3.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-200">
                          {n.ticker}
                        </span>
                        <span className="text-amber-600 dark:text-amber-400">{n.severity}</span>
                      </div>
                      <div className="text-xs font-medium text-slate-900 dark:text-slate-100 mt-1">
                        {n.title}
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-4 space-y-2">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Regras Monitoradas ({DEMO_ALERT_RULES.length})
                </div>
                {DEMO_ALERT_RULES.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between text-xs py-1.5 border-t border-slate-200 dark:border-white/[0.05] first:border-t-0"
                  >
                    <span className="font-mono text-slate-800 dark:text-slate-200">{r.targetTicker}</span>
                    <span className="text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                      {r.description}
                    </span>
                  </div>
                ))}
              </section>

              <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-4 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-700 dark:text-slate-300">
                  Precisa de Backtesting, Relatórios CSV ou Jarbas?
                </div>
                <Link
                  to="/"
                  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white whitespace-nowrap"
                >
                  Abrir Versão Completa
                </Link>
              </div>
            </div>
          )}
        </main>

        <nav
          aria-label="Navegação PWA Enxuta"
          className="fixed bottom-0 w-full max-w-xl z-40 h-14 bg-white/95 dark:bg-[#0D1322]/95 backdrop-blur-md border-t border-slate-200 dark:border-white/[0.08] grid grid-cols-4"
        >
          {(
            [
              { id: 'resumo', label: 'Resumo', icon: Activity },
              { id: 'scanner', label: 'Scanner', icon: Radar },
              { id: 'payoff', label: 'Payoff', icon: Calculator },
              { id: 'alertas', label: 'Alertas', icon: Bell },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[11px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <OfflineIndicator />
    </div>
  );
};
