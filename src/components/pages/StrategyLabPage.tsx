import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, RotateCcw, Scale, Trash2 } from 'lucide-react';
import {
  DEMO_ASSETS,
  DEMO_OPTION_CHAIN,
  DEMO_STRATEGIES_CATALOG,
} from '../../data/demoMarketData';
import { instantiateStrategyLegs } from '../../services/strategyService';
import { OptionType } from '../../types/market';
import { StrategyLeg, StrategySide } from '../../types/strategy';
import {
  buildPayoffCurve,
  calculateBlackScholes,
  computeStrategyMetrics,
} from '../../utils/blackScholes';
import { formatBRL, formatPercent } from '../../utils/formatters';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { MetricCard } from '../common/MetricCard';
import { PayoffChart } from '../common/PayoffChart';

export const StrategyLabPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTicker = (searchParams.get('ticker') ?? 'PETR4').toUpperCase();
  const initialStrategyId = searchParams.get('strategy') ?? 'bull-call-spread';
  const initialOptionTicker = searchParams.get('option');

  const [selectedTicker, setSelectedTicker] = useState<string>(
    DEMO_ASSETS.some((a) => a.ticker === initialTicker) ? initialTicker : 'PETR4'
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string>(initialStrategyId);
  const [comparePresetId, setComparePresetId] = useState<string>('iron-condor');
  const [showCompare, setShowCompare] = useState<boolean>(false);
  const [riskFreeRate, setRiskFreeRate] = useState<number>(11.75);
  const [daysElapsed, setDaysElapsed] = useState<number>(0);
  const [ivShift, setIvShift] = useState<number>(0);
  const [legs, setLegs] = useState<StrategyLeg[]>(() => {
    if (initialOptionTicker) {
      const opt = DEMO_OPTION_CHAIN.find((o) => o.ticker === initialOptionTicker);
      if (opt) {
        return [
          {
            id: `leg-init-${opt.ticker}`,
            optionTicker: opt.ticker,
            side: 'COMPRA',
            type: opt.type,
            strike: opt.strike,
            premium: opt.premium,
            quantity: 100,
            daysToExpiration: opt.daysToExpiration,
            impliedVolatility: opt.impliedVolatility,
          },
        ];
      }
    }
    const preset =
      DEMO_STRATEGIES_CATALOG.find((s) => s.id === initialStrategyId) ??
      DEMO_STRATEGIES_CATALOG[6];
    return instantiateStrategyLegs(preset, initialTicker, 11.75).legs;
  });

  const activeAsset = useMemo(
    () => DEMO_ASSETS.find((a) => a.ticker === selectedTicker) ?? DEMO_ASSETS[0],
    [selectedTicker]
  );

  const assetOptions = useMemo(
    () => DEMO_OPTION_CHAIN.filter((o) => o.underlyingTicker === activeAsset.ticker),
    [activeAsset.ticker]
  );

  useEffect(() => {
    if (daysElapsed > 45) setDaysElapsed(45);
  }, [daysElapsed]);

  const handleLoadPreset = (strategyId: string, ticker = selectedTicker) => {
    setSelectedPresetId(strategyId);
    const strat =
      DEMO_STRATEGIES_CATALOG.find((s) => s.id === strategyId) ?? DEMO_STRATEGIES_CATALOG[0];
    const { legs: newLegs } = instantiateStrategyLegs(strat, ticker, riskFreeRate);
    setLegs(newLegs);
    setDaysElapsed(0);
    setIvShift(0);
  };

  const handleChangeTicker = (newTicker: string) => {
    setSelectedTicker(newTicker);
    handleLoadPreset(selectedPresetId, newTicker);
  };

  const handleAddOptionFromChain = (optionTicker: string) => {
    const opt = assetOptions.find((o) => o.ticker === optionTicker);
    if (!opt) return;
    setLegs((prev) => [
      ...prev,
      {
        id: `leg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        optionTicker: opt.ticker,
        side: 'COMPRA',
        type: opt.type,
        strike: opt.strike,
        premium: opt.premium,
        quantity: 100,
        daysToExpiration: opt.daysToExpiration,
        impliedVolatility: opt.impliedVolatility,
      },
    ]);
  };

  const handleAddCustomLeg = (type: OptionType | 'ATIVO') => {
    const strike = Number((Math.round(activeAsset.spotPrice * 2) / 2).toFixed(2));
    const premium =
      type === 'ATIVO'
        ? activeAsset.spotPrice
        : Number(
            Math.max(
              0.1,
              calculateBlackScholes(
                activeAsset.spotPrice,
                strike,
                18,
                activeAsset.ivCurrent,
                riskFreeRate,
                type
              ).price
            ).toFixed(2)
          );

    setLegs((prev) => [
      ...prev,
      {
        id: `leg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        optionTicker: type === 'ATIVO' ? activeAsset.ticker : `${activeAsset.ticker.slice(0, 4)}SIM`,
        side: 'COMPRA',
        type,
        strike,
        premium,
        quantity: 100,
        daysToExpiration: 18,
        impliedVolatility: activeAsset.ivCurrent,
      },
    ]);
  };

  const updateLeg = <K extends keyof StrategyLeg>(id: string, key: K, value: StrategyLeg[K]) => {
    setLegs((prev) => prev.map((leg) => (leg.id === id ? { ...leg, [key]: value } : leg)));
  };

  const removeLeg = (id: string) => {
    setLegs((prev) => prev.filter((leg) => leg.id !== id));
  };

  const recalculateLegPremiumBsm = (id: string) => {
    setLegs((prev) =>
      prev.map((leg) => {
        if (leg.id !== id || leg.type === 'ATIVO') return leg;
        const bsm = calculateBlackScholes(
          activeAsset.spotPrice,
          leg.strike,
          leg.daysToExpiration,
          leg.impliedVolatility,
          riskFreeRate,
          leg.type
        );
        return { ...leg, premium: Number(Math.max(0.01, bsm.price).toFixed(2)) };
      })
    );
  };

  const payoffData = useMemo(
    () => buildPayoffCurve(legs, activeAsset.spotPrice, riskFreeRate, daysElapsed, ivShift),
    [legs, activeAsset.spotPrice, riskFreeRate, daysElapsed, ivShift]
  );

  const metrics = useMemo(
    () => computeStrategyMetrics(legs, activeAsset.spotPrice, riskFreeRate),
    [legs, activeAsset.spotPrice, riskFreeRate]
  );

  const maxDteInLegs = useMemo(
    () => Math.max(18, ...legs.map((l) => l.daysToExpiration)),
    [legs]
  );

  const compareBenchmark = useMemo(() => {
    const preset =
      DEMO_STRATEGIES_CATALOG.find((s) => s.id === comparePresetId) ??
      DEMO_STRATEGIES_CATALOG[0];
    const { legs: benchLegs } = instantiateStrategyLegs(preset, activeAsset.ticker, riskFreeRate);
    return {
      preset,
      metrics: computeStrategyMetrics(benchLegs, activeAsset.spotPrice, riskFreeRate),
    };
  }, [comparePresetId, activeAsset.ticker, activeAsset.spotPrice, riskFreeRate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1">
          <DemoDataBanner scopeLabel="Simulação Matemática (Black-Scholes-Merton) & Projeção T+N — distinta de histórico real B3 (Backtesting)" />
        </div>
        <button
          type="button"
          onClick={() => setShowCompare((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
            showCompare
              ? 'bg-blue-600 border-blue-600 text-white'
              : 'border-slate-200 dark:border-white/[0.1] module-glass text-slate-700 dark:text-slate-200'
          }`}
        >
          <Scale className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Comparar Estruturas</span>
        </button>
      </div>

      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label htmlFor="lab-asset" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Ativo-Objeto
          </label>
          <select
            id="lab-asset"
            value={selectedTicker}
            onChange={(e) => handleChangeTicker(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          >
            {DEMO_ASSETS.map((a) => (
              <option key={a.ticker} value={a.ticker}>
                {a.ticker} — {a.companyName} ({formatBRL(a.spotPrice)})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lab-preset" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Modelo Base de Estratégia
          </label>
          <select
            id="lab-preset"
            value={selectedPresetId}
            onChange={(e) => handleLoadPreset(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          >
            {DEMO_STRATEGIES_CATALOG.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.outlook})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="lab-chain-add" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
            Adicionar Série da Cadeia ({activeAsset.ticker})
          </label>
          <select
            id="lab-chain-add"
            value=""
            onChange={(e) => {
              if (e.target.value) handleAddOptionFromChain(e.target.value);
            }}
            className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          >
            <option value="">Selecionar opção da grade...</option>
            {assetOptions.map((opt) => (
              <option key={opt.ticker} value={opt.ticker}>
                {opt.ticker} · {opt.type} Strike {formatBRL(opt.strike)} · Prêmio {formatBRL(opt.premium)} ({opt.daysToExpiration}d)
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <MetricCard
          label={metrics.netPremiumTotal >= 0 ? 'Crédito Líquido Inicial' : 'Débito Líquido Inicial'}
          value={formatBRL(Math.abs(metrics.netPremiumTotal))}
          delta={metrics.netPremiumTotal >= 0 ? 'Recebimento' : 'Desembolso'}
          deltaTone={metrics.netPremiumTotal >= 0 ? 'positive' : 'info'}
          subtext={`Spot ref. ${formatBRL(activeAsset.spotPrice)}`}
        />
        <MetricCard
          label="Ganho Máximo Estimado"
          value={metrics.maxGain === 'Ilimitado' ? 'Ilimitado' : formatBRL(metrics.maxGain)}
          delta={
            metrics.potentialRoiPercent !== null
              ? `ROI ${formatPercent(metrics.potentialRoiPercent, true, 1)}`
              : 'Direcional aberto'
          }
          deltaTone="positive"
          subtext="Sobre risco/capital estimado"
        />
        <MetricCard
          label="Perda Máxima Estimada"
          value={metrics.maxLoss === 'Ilimitada' ? 'Ilimitada' : formatBRL(Math.abs(metrics.maxLoss))}
          delta={metrics.maxLoss === 'Ilimitada' ? 'Atenção à margem' : 'Risco definido'}
          deltaTone={metrics.maxLoss === 'Ilimitada' ? 'negative' : 'warning'}
          subtext={`Capital ref. ${formatBRL(metrics.capitalRequired)}`}
        />
        <MetricCard
          label="Pontos de Equilíbrio"
          value={
            metrics.breakEvens.length > 0
              ? metrics.breakEvens.map((b) => formatBRL(b)).join(' · ')
              : 'Sem cruzamento'
          }
          delta={`${legs.length} ${legs.length === 1 ? 'perna' : 'pernas'}`}
          deltaTone="neutral"
          subtext="No vencimento simulado"
        />
        <MetricCard
          label="Gregas Consolidadas"
          value={`Δ ${metrics.portfolioDelta.toFixed(1)}`}
          delta={`Θ ${metrics.portfolioTheta >= 0 ? '+' : ''}${metrics.portfolioTheta.toFixed(2)}/dia`}
          deltaTone={metrics.portfolioTheta >= 0 ? 'positive' : 'negative'}
          subtext={`Γ ${metrics.portfolioGamma.toFixed(2)} · ν ${metrics.portfolioVega.toFixed(1)}`}
        />
      </section>

      {showCompare && (
        <section className="rounded-xl border border-blue-200 dark:border-blue-500/30 module-glass p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Comparação de Estruturas ({activeAsset.ticker})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Confronte sua montagem personalizada com qualquer estrutura de referência no mesmo ativo.
              </p>
            </div>
            <select
              value={comparePresetId}
              onChange={(e) => setComparePresetId(e.target.value)}
              aria-label="Selecionar estrutura de referência"
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            >
              {DEMO_STRATEGIES_CATALOG.map((s) => (
                <option key={s.id} value={s.id}>
                  Referência: {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] text-slate-500">
                  <th className="py-2 pr-3">Métrica</th>
                  <th className="py-2 px-3">Estrutura Atual (Lab)</th>
                  <th className="py-2 pl-3">{compareBenchmark.preset.name}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.05] font-mono tabular-nums">
                <tr>
                  <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Capital / Risco</td>
                  <td className="py-2 px-3">{formatBRL(metrics.capitalRequired)}</td>
                  <td className="py-2 pl-3">{formatBRL(compareBenchmark.metrics.capitalRequired)}</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Ganho Máximo</td>
                  <td className="py-2 px-3 text-emerald-600 dark:text-emerald-400">
                    {metrics.maxGain === 'Ilimitado' ? 'Ilimitado' : formatBRL(metrics.maxGain)}
                  </td>
                  <td className="py-2 pl-3 text-emerald-600 dark:text-emerald-400">
                    {compareBenchmark.metrics.maxGain === 'Ilimitado'
                      ? 'Ilimitado'
                      : formatBRL(compareBenchmark.metrics.maxGain)}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">ROI Potencial</td>
                  <td className="py-2 px-3">
                    {metrics.potentialRoiPercent !== null ? `${metrics.potentialRoiPercent}%` : 'Aberto'}
                  </td>
                  <td className="py-2 pl-3">
                    {compareBenchmark.metrics.potentialRoiPercent !== null
                      ? `${compareBenchmark.metrics.potentialRoiPercent}%`
                      : 'Aberto'}
                  </td>
                </tr>
                <tr>
                  <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Delta / Theta</td>
                  <td className="py-2 px-3">
                    Δ {metrics.portfolioDelta.toFixed(1)} · Θ {metrics.portfolioTheta.toFixed(2)}
                  </td>
                  <td className="py-2 pl-3">
                    Δ {compareBenchmark.metrics.portfolioDelta.toFixed(1)} · Θ{' '}
                    {compareBenchmark.metrics.portfolioTheta.toFixed(2)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-8 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Gráfico de Payoff Interativo — {activeAsset.ticker}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Linha contínua verde/vermelha: resultado no vencimento · Linha tracejada azul: curva teórica em T+{daysElapsed}d
              </p>
            </div>
            <div className="text-xs font-mono text-slate-700 dark:text-slate-300">
              Spot atual: {formatBRL(activeAsset.spotPrice)}
            </div>
          </div>

          <PayoffChart
            data={payoffData}
            referenceSpot={activeAsset.spotPrice}
            breakEvens={metrics.breakEvens}
            height={320}
            showCurrentCurve
          />
        </section>

        <section className="xl:col-span-4 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 space-y-5">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Simulador de Cenários (T+N e IV)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Ajuste passagem do tempo, choque de volatilidade e taxa livre de risco.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-700 dark:text-slate-300">Dias decorridos (Decaimento Theta)</span>
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-300">
                  T + {daysElapsed} dias
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={maxDteInLegs}
                step={1}
                value={daysElapsed}
                onChange={(e) => setDaysElapsed(Number(e.target.value))}
                className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-700 dark:text-slate-300">Choque de Volatilidade Implícita</span>
                <span className="font-mono font-semibold text-amber-600 dark:text-amber-300">
                  {ivShift > 0 ? `+${ivShift}` : ivShift} p.p.
                </span>
              </div>
              <input
                type="range"
                min={-15}
                max={25}
                step={1}
                value={ivShift}
                onChange={(e) => setIvShift(Number(e.target.value))}
                className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label htmlFor="lab-selic" className="text-slate-700 dark:text-slate-300">
                  Taxa Livre de Risco (Selic % a.a.)
                </label>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                  {riskFreeRate.toFixed(2)}%
                </span>
              </div>
              <input
                id="lab-selic"
                type="range"
                min={5}
                max={18}
                step={0.25}
                value={riskFreeRate}
                onChange={(e) => setRiskFreeRate(Number(e.target.value))}
                className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-white/[0.08] space-y-2 text-xs">
            <div className="font-medium text-slate-700 dark:text-slate-300">
              Sensibilidades Detalhadas (Carteira)
            </div>
            <div className="grid grid-cols-2 gap-2 font-mono tabular-nums text-slate-800 dark:text-slate-300">
              <div className="flex justify-between bg-slate-100 dark:bg-[#0B1120] px-2.5 py-1.5 rounded-md">
                <span className="text-slate-500">Delta</span>
                <span>{metrics.portfolioDelta.toFixed(2)}</span>
              </div>
              <div className="flex justify-between bg-slate-100 dark:bg-[#0B1120] px-2.5 py-1.5 rounded-md">
                <span className="text-slate-500">Gamma</span>
                <span>{metrics.portfolioGamma.toFixed(3)}</span>
              </div>
              <div className="flex justify-between bg-slate-100 dark:bg-[#0B1120] px-2.5 py-1.5 rounded-md">
                <span className="text-slate-500">Theta</span>
                <span>{metrics.portfolioTheta.toFixed(2)}</span>
              </div>
              <div className="flex justify-between bg-slate-100 dark:bg-[#0B1120] px-2.5 py-1.5 rounded-md">
                <span className="text-slate-500">Vega</span>
                <span>{metrics.portfolioVega.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setDaysElapsed(0);
              setIvShift(0);
              setRiskFreeRate(11.75);
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.05] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Resetar Cenário</span>
          </button>
        </section>
      </div>

      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Pernas da Estrutura</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Edite direção, tipo, strike, vencimento, quantidade ou recalcule o prêmio teórico via Black-Scholes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleAddCustomLeg('CALL')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-600/20 border border-emerald-200 dark:border-emerald-500/30 px-3 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-600/30 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Call</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddCustomLeg('PUT')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 dark:bg-rose-600/20 border border-rose-200 dark:border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-600/30 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Put</span>
            </button>
            <button
              type="button"
              onClick={() => handleAddCustomLeg('ATIVO')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/30 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/30 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ativo</span>
            </button>
          </div>
        </div>

        {legs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Nenhuma perna configurada. Adicione uma Call, Put ou posição no Ativo acima.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                  <th className="py-3 px-3">Série / Código</th>
                  <th className="py-3 px-3">Direção</th>
                  <th className="py-3 px-3">Tipo</th>
                  <th className="py-3 px-3">Strike (R$)</th>
                  <th className="py-3 px-3">Prêmio / Preço (R$)</th>
                  <th className="py-3 px-3">Qtde</th>
                  <th className="py-3 px-3">Venc. (Dias)</th>
                  <th className="py-3 px-3">IV (%)</th>
                  <th className="py-3 px-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs font-mono tabular-nums">
                {legs.map((leg) => (
                  <tr key={leg.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                    <td className="py-2.5 px-3">
                      <input
                        type="text"
                        value={leg.optionTicker}
                        onChange={(e) => updateLeg(leg.id, 'optionTicker', e.target.value.toUpperCase())}
                        className="w-24 rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 text-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <select
                        value={leg.side}
                        onChange={(e) => updateLeg(leg.id, 'side', e.target.value as StrategySide)}
                        className={`rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 font-medium ${
                          leg.side === 'COMPRA'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        <option value="COMPRA">COMPRA</option>
                        <option value="VENDA">VENDA</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 font-sans">
                      <select
                        value={leg.type}
                        onChange={(e) =>
                          updateLeg(leg.id, 'type', e.target.value as StrategyLeg['type'])
                        }
                        className="rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 text-slate-800 dark:text-slate-200"
                      >
                        <option value="CALL">CALL</option>
                        <option value="PUT">PUT</option>
                        <option value="ATIVO">ATIVO</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        disabled={leg.type === 'ATIVO'}
                        value={leg.strike}
                        onChange={(e) => updateLeg(leg.id, 'strike', Number(e.target.value))}
                        className="w-20 rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 text-slate-900 dark:text-slate-100 disabled:opacity-40"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={leg.premium}
                          onChange={(e) => updateLeg(leg.id, 'premium', Number(e.target.value))}
                          className="w-20 rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 text-slate-900 dark:text-slate-100"
                        />
                        {leg.type !== 'ATIVO' && (
                          <button
                            type="button"
                            onClick={() => recalculateLegPremiumBsm(leg.id)}
                            title="Calcular prêmio teórico Black-Scholes"
                            className="font-sans text-[10px] text-blue-600 dark:text-blue-400 hover:text-blue-500 px-1.5 py-1 rounded border border-blue-200 dark:border-blue-500/25 cursor-pointer"
                          >
                            BSM
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        step="100"
                        min="100"
                        value={leg.quantity}
                        onChange={(e) =>
                          updateLeg(leg.id, 'quantity', Math.max(1, Number(e.target.value)))
                        }
                        className="w-20 rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 text-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        step="1"
                        min="1"
                        max="365"
                        disabled={leg.type === 'ATIVO'}
                        value={leg.daysToExpiration}
                        onChange={(e) =>
                          updateLeg(leg.id, 'daysToExpiration', Math.max(1, Number(e.target.value)))
                        }
                        className="w-16 rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 text-slate-900 dark:text-slate-100 disabled:opacity-40"
                      />
                    </td>
                    <td className="py-2.5 px-3">
                      <input
                        type="number"
                        step="0.5"
                        min="5"
                        max="150"
                        disabled={leg.type === 'ATIVO'}
                        value={leg.impliedVolatility}
                        onChange={(e) =>
                          updateLeg(leg.id, 'impliedVolatility', Math.max(5, Number(e.target.value)))
                        }
                        className="w-16 rounded border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2 py-1 text-slate-900 dark:text-slate-100 disabled:opacity-40"
                      />
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => removeLeg(leg.id)}
                        aria-label={`Remover perna ${leg.optionTicker}`}
                        className="p-1.5 rounded text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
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
  );
};
