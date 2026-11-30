import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Scale } from 'lucide-react';
import { DEMO_B3_UNIVERSE } from '../../data/demoExtendedData';
import { DEMO_ASSETS, DEMO_STRATEGIES_CATALOG } from '../../data/demoMarketData';
import { instantiateStrategyLegs } from '../../services/strategyService';
import { RiskLevel } from '../../types/scanner';
import { MarketOutlook } from '../../types/strategy';
import { buildPayoffCurve, computeStrategyMetrics } from '../../utils/blackScholes';
import { formatBRL } from '../../utils/formatters';
import { PayoffChart } from '../common/PayoffChart';

const OUTLOOK_FILTERS: Array<'ALL' | MarketOutlook> = [
  'ALL',
  'Alta',
  'Baixa',
  'Lateralidade',
  'Volatilidade',
  'Proteção',
];

const RISK_FILTERS: Array<'ALL' | RiskLevel> = ['ALL', 'Baixo', 'Moderado', 'Elevado'];

export const StrategiesCatalogPage: React.FC = () => {
  const navigate = useNavigate();
  const [outlookFilter, setOutlookFilter] = useState<'ALL' | MarketOutlook>('ALL');
  const [riskFilter, setRiskFilter] = useState<'ALL' | RiskLevel>('ALL');
  const [referenceTicker, setReferenceTicker] = useState<string>('PETR4');
  const [selectedId, setSelectedId] = useState<string>(DEMO_STRATEGIES_CATALOG[0].id);
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [compareId, setCompareId] = useState<string>('iron-condor');
  const [customAssets, setCustomAssets] = useState<
    Array<{ ticker: string; spotPrice: number; ivCurrent: number }>
  >([]);
  const [newTicker, setNewTicker] = useState('');
  const [newSpot, setNewSpot] = useState('');

  const filteredStrategies = useMemo(() => {
    return DEMO_STRATEGIES_CATALOG.filter((s) => {
      if (outlookFilter !== 'ALL' && s.outlook !== outlookFilter) return false;
      if (riskFilter !== 'ALL' && s.riskProfile !== riskFilter) return false;
      return true;
    });
  }, [outlookFilter, riskFilter]);

  const activeStrategy = useMemo(() => {
    return (
      filteredStrategies.find((s) => s.id === selectedId) ??
      filteredStrategies[0] ??
      DEMO_STRATEGIES_CATALOG[0]
    );
  }, [filteredStrategies, selectedId]);

  const compareStrategy = useMemo(() => {
    return (
      DEMO_STRATEGIES_CATALOG.find((s) => s.id === compareId) ?? DEMO_STRATEGIES_CATALOG[1]
    );
  }, [compareId]);

  const assetOptions = useMemo(() => {
    const base = DEMO_ASSETS.map((a) => ({
      ticker: a.ticker,
      spotPrice: a.spotPrice,
      ivCurrent: a.ivCurrent,
    }));
    const existing = new Set(base.map((a) => a.ticker));
    const extra = customAssets.filter((a) => !existing.has(a.ticker));
    return [...base, ...extra];
  }, [customAssets]);

  const selectedAsset = useMemo(
    () => assetOptions.find((a) => a.ticker === referenceTicker) ?? assetOptions[0],
    [assetOptions, referenceTicker]
  );

  const includeAsset = () => {
    const ticker = newTicker.trim().toUpperCase();
    const spot = Number(newSpot);
    if (!ticker || !Number.isFinite(spot) || spot <= 0) return;
    setCustomAssets((prev) =>
      prev.some((a) => a.ticker === ticker)
        ? prev
        : [...prev, { ticker, spotPrice: spot, ivCurrent: 30 }]
    );
    setReferenceTicker(ticker);
    setNewTicker('');
    setNewSpot('');
  };

  const previewSimulation = useMemo(() => {
    const { spot, legs } = instantiateStrategyLegs(activeStrategy, referenceTicker, 11.75, {
      spot: selectedAsset.spotPrice,
      iv: selectedAsset.ivCurrent,
    });
    const curve = buildPayoffCurve(legs, spot);
    const metrics = computeStrategyMetrics(legs, spot);
    const contracts = legs.reduce((acc, l) => acc + l.quantity, 0);
    const avgDte = legs.length > 0 ? Math.round(legs.reduce((a, l) => a + l.daysToExpiration, 0) / legs.length) : 18;
    const entryPrice = legs.reduce((acc, l) => acc + (l.side === 'COMPRA' ? l.premium : -l.premium), 0);
    const universeObj = DEMO_B3_UNIVERSE.find((a) => a.ticker === referenceTicker);
    return {
      spot,
      legs,
      curve,
      metrics,
      contracts,
      avgDte,
      entryPrice,
      liquidityScore: universeObj?.liquidityScore ?? 92,
      estProbability: Math.min(82, Math.max(28, Math.round(62 - Math.abs(metrics.portfolioDelta) * 0.08))),
    };
  }, [activeStrategy, referenceTicker, selectedAsset]);

  const compareSimulation = useMemo(() => {
    if (!compareMode) return null;
    const { spot, legs } = instantiateStrategyLegs(compareStrategy, referenceTicker, 11.75, {
      spot: selectedAsset.spotPrice,
      iv: selectedAsset.ivCurrent,
    });
    const metrics = computeStrategyMetrics(legs, spot);
    const contracts = legs.reduce((acc, l) => acc + l.quantity, 0);
    return { spot, legs, metrics, contracts };
  }, [compareMode, compareStrategy, referenceTicker, selectedAsset]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Cenário de Mercado
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OUTLOOK_FILTERS.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setOutlookFilter(o)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  outlookFilter === o
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {o === 'ALL' ? 'Todos os cenários' : o}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Perfil de Risco
          </div>
          <div className="flex flex-wrap gap-1.5">
            {RISK_FILTERS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRiskFilter(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  riskFilter === r
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {r === 'ALL' ? 'Todos os riscos' : r}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <div>
            <label htmlFor="strat-ref-ticker" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
              Ativo Base
            </label>
            <select
              id="strat-ref-ticker"
              value={referenceTicker}
              onChange={(e) => setReferenceTicker(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
            >
              {assetOptions.map((a) => (
                <option key={a.ticker} value={a.ticker}>
                  {a.ticker} ({formatBRL(a.spotPrice)})
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end gap-1.5">
            <div>
              <label htmlFor="strat-new-ticker" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Incluir Ativo
              </label>
              <input
                id="strat-new-ticker"
                value={newTicker}
                onChange={(e) => setNewTicker(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') includeAsset();
                }}
                placeholder="TICKER"
                className="w-24 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-1.5 text-xs font-mono uppercase text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>
            <div>
              <label htmlFor="strat-new-spot" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Preço
              </label>
              <input
                id="strat-new-spot"
                value={newSpot}
                onChange={(e) => setNewSpot(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') includeAsset();
                }}
                inputMode="decimal"
                placeholder="0,00"
                className="w-20 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>
            <button
              type="button"
              onClick={includeAsset}
              className="rounded-lg border border-blue-200 dark:border-blue-500/30 bg-blue-50 dark:bg-blue-600/10 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/20 transition-colors cursor-pointer"
            >
              Incluir
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCompareMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              compareMode
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Comparar Estratégias</span>
          </button>
        </div>
      </section>

      {filteredStrategies.length === 0 ? (
        <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-10 text-center space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Nenhuma estratégia encontrada para a combinação selecionada.
          </p>
          <button
            type="button"
            onClick={() => {
              setOutlookFilter('ALL');
              setRiskFilter('ALL');
            }}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
          >
            Mostrar todas as 13 estratégias
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-4 space-y-2.5">
            {filteredStrategies.map((st) => {
              const isSelected = st.id === activeStrategy.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSelectedId(st.id)}
                  className={`w-full text-left rounded-xl border p-4 module-card-fx cursor-pointer ${
                    isSelected
                      ? 'bg-blue-50/85 dark:bg-[#162036]/85 backdrop-blur-md border-blue-400 dark:border-blue-500/50 shadow-[0_6px_20px_-6px_rgba(37,99,235,0.25)]'
                      : 'module-glass border-slate-200/85 dark:border-white/[0.09] hover:border-blue-300 dark:hover:border-blue-500/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{st.name}</h3>
                    <span
                      className={`text-xs font-medium ${
                        st.riskProfile === 'Baixo'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : st.riskProfile === 'Moderado'
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      Risco {st.riskProfile}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {st.englishName} · Cenário: {st.outlook} · {st.legsCount}{' '}
                    {st.legsCount === 1 ? 'perna' : 'pernas'}
                  </div>
                  <p className="mt-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed line-clamp-2">
                    {st.description}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="xl:col-span-8 xl:sticky xl:top-22 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {activeStrategy.englishName} · {activeStrategy.complexity} · Cenário: {activeStrategy.outlook}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {activeStrategy.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate(`/laboratorio?strategy=${activeStrategy.id}&ticker=${referenceTicker}`)}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 transition-colors cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Simular no Laboratório</span>
              </button>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeStrategy.description}
            </p>

            {/* Executive Parameters Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs font-mono tabular-nums">
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">Ativo / Contratos</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {referenceTicker} · {previewSimulation.contracts} opc
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">Vencimento / Liq.</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {previewSimulation.avgDte}d · Score {previewSimulation.liquidityScore}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">Entrada / Investimento</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatBRL(Math.abs(previewSimulation.entryPrice))} · {formatBRL(previewSimulation.metrics.capitalRequired, 0)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">Crédito / Débito</div>
                <div
                  className={`font-semibold mt-0.5 ${
                    previewSimulation.metrics.netPremiumTotal >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-blue-600 dark:text-blue-400'
                  }`}
                >
                  {previewSimulation.metrics.netPremiumTotal >= 0 ? 'Créd. ' : 'Déb. '}
                  {formatBRL(Math.abs(previewSimulation.metrics.netPremiumTotal), 0)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">Lucro / Perda Máx.</div>
                <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    {previewSimulation.metrics.maxGain === 'Ilimitado'
                      ? 'Ilim.'
                      : formatBRL(previewSimulation.metrics.maxGain, 0)}
                  </span>{' '}
                  /{' '}
                  <span className="text-rose-600 dark:text-rose-400">
                    {previewSimulation.metrics.maxLoss === 'Ilimitada'
                      ? 'Ilim.'
                      : formatBRL(Math.abs(previewSimulation.metrics.maxLoss), 0)}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">Break-even</div>
                <div className="font-semibold text-amber-600 dark:text-amber-300 mt-0.5 truncate">
                  {previewSimulation.metrics.breakEvens.length > 0
                    ? previewSimulation.metrics.breakEvens.map((b) => formatBRL(b)).join(' / ')
                    : 'Sem cruzamento'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">ROI / Prob. Est.</div>
                <div className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {previewSimulation.metrics.potentialRoiPercent !== null
                    ? `${previewSimulation.metrics.potentialRoiPercent}%`
                    : 'Aberto'}{' '}
                  · {previewSimulation.estProbability}%
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3">
                <div className="font-sans text-[11px] text-slate-500">Gregas (Δ / Θ / ν)</div>
                <div className="font-semibold text-slate-800 dark:text-slate-200 mt-0.5">
                  {previewSimulation.metrics.portfolioDelta.toFixed(0)} /{' '}
                  {previewSimulation.metrics.portfolioTheta.toFixed(1)} /{' '}
                  {previewSimulation.metrics.portfolioVega.toFixed(0)}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>
                  Diagrama Teórico de Payoff ({referenceTicker} {formatBRL(previewSimulation.spot)})
                </span>
                <span className="font-mono">{activeStrategy.indicativeRoiRange}</span>
              </div>
              <PayoffChart
                data={previewSimulation.curve}
                referenceSpot={previewSimulation.spot}
                breakEvens={previewSimulation.metrics.breakEvens}
                height={230}
              />
            </div>

            {compareMode && compareSimulation && (
              <div className="rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/60 dark:bg-blue-500/[0.06] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-blue-950 dark:text-blue-200">
                    Comparação Direta de Estruturas ({referenceTicker})
                  </div>
                  <select
                    value={compareId}
                    onChange={(e) => setCompareId(e.target.value)}
                    aria-label="Selecionar estratégia para comparar"
                    className="rounded-lg border border-blue-200 dark:border-blue-500/30 bg-white dark:bg-[#0B1120] px-2.5 py-1 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {DEMO_STRATEGIES_CATALOG.map((s) => (
                      <option key={s.id} value={s.id}>
                        Comparar com: {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-blue-200/80 dark:border-white/[0.08] text-[11px] text-slate-600 dark:text-slate-400">
                        <th className="py-2 pr-3">Métrica Simulada</th>
                        <th className="py-2 px-3">{activeStrategy.name}</th>
                        <th className="py-2 pl-3">{compareStrategy.name}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blue-200/50 dark:divide-white/[0.05] font-mono tabular-nums">
                      <tr>
                        <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Capital Req.</td>
                        <td className="py-2 px-3">{formatBRL(previewSimulation.metrics.capitalRequired, 0)}</td>
                        <td className="py-2 pl-3">{formatBRL(compareSimulation.metrics.capitalRequired, 0)}</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Ganho Máx.</td>
                        <td className="py-2 px-3 text-emerald-600 dark:text-emerald-400">
                          {previewSimulation.metrics.maxGain === 'Ilimitado' ? 'Ilimitado' : formatBRL(previewSimulation.metrics.maxGain, 0)}
                        </td>
                        <td className="py-2 pl-3 text-emerald-600 dark:text-emerald-400">
                          {compareSimulation.metrics.maxGain === 'Ilimitado' ? 'Ilimitado' : formatBRL(compareSimulation.metrics.maxGain, 0)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Perda Máx.</td>
                        <td className="py-2 px-3 text-rose-600 dark:text-rose-400">
                          {previewSimulation.metrics.maxLoss === 'Ilimitada' ? 'Ilimitada' : formatBRL(Math.abs(previewSimulation.metrics.maxLoss), 0)}
                        </td>
                        <td className="py-2 pl-3 text-rose-600 dark:text-rose-400">
                          {compareSimulation.metrics.maxLoss === 'Ilimitada' ? 'Ilimitada' : formatBRL(Math.abs(compareSimulation.metrics.maxLoss), 0)}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">ROI Potencial</td>
                        <td className="py-2 px-3">
                          {previewSimulation.metrics.potentialRoiPercent !== null ? `${previewSimulation.metrics.potentialRoiPercent}%` : 'Aberto'}
                        </td>
                        <td className="py-2 pl-3">
                          {compareSimulation.metrics.potentialRoiPercent !== null ? `${compareSimulation.metrics.potentialRoiPercent}%` : 'Aberto'}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-sans text-slate-600 dark:text-slate-300">Gregas (Δ / Θ)</td>
                        <td className="py-2 px-3">
                          {previewSimulation.metrics.portfolioDelta.toFixed(1)} / {previewSimulation.metrics.portfolioTheta.toFixed(1)}
                        </td>
                        <td className="py-2 pl-3">
                          {compareSimulation.metrics.portfolioDelta.toFixed(1)} / {compareSimulation.metrics.portfolioTheta.toFixed(1)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200 dark:border-white/[0.08] text-xs">
              <div>
                <dt className="font-medium text-slate-500 dark:text-slate-400">Objetivo</dt>
                <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {activeStrategy.objective}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-slate-500 dark:text-slate-400">Cenário Ideal</dt>
                <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {activeStrategy.idealScenario}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-emerald-600 dark:text-emerald-400">Ganho Máximo</dt>
                <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {activeStrategy.maxGainDescription}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-rose-600 dark:text-rose-400">Risco Máximo</dt>
                <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {activeStrategy.maxRiskDescription}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-amber-600 dark:text-amber-400">
                  Ponto de Equilíbrio (Break-even)
                </dt>
                <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {activeStrategy.breakEvenDescription}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-blue-600 dark:text-blue-400">ROI Potencial Indicativo</dt>
                <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                  {activeStrategy.indicativeRoiRange}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
};

