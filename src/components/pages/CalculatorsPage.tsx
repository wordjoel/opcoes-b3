import React, { useMemo, useState } from 'react';
import { Calculator, Info, ShieldAlert } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import {
  runBlackScholesAndGreeksPreview,
  runCompoundAndPatrimonyPreview,
  runPayoffAndRoiPreview,
} from '../../services/calculatorService';
import { OptionType } from '../../types/market';
import { StrategyLeg, StrategySide } from '../../types/strategy';
import { formatBRL, formatPercent } from '../../utils/formatters';
import { MetricCard } from '../common/MetricCard';
import { PayoffChart } from '../common/PayoffChart';

type CalcTabId =
  | 'payoff'
  | 'roi'
  | 'black-scholes'
  | 'gregas'
  | 'probabilidade'
  | 'dividendos'
  | 'juros-compostos'
  | 'patrimonio'
  | 'risco'
  | 'cenarios';

const CALC_TABS: Array<{ id: CalcTabId; label: string; category: string }> = [
  { id: 'payoff', label: 'Payoff', category: 'Opções' },
  { id: 'roi', label: 'ROI', category: 'Opções' },
  { id: 'black-scholes', label: 'Black-Scholes', category: 'Opções' },
  { id: 'gregas', label: 'Gregas', category: 'Opções' },
  { id: 'probabilidade', label: 'Probabilidade', category: 'Opções' },
  { id: 'cenarios', label: 'Simulação de Cenários', category: 'Opções' },
  { id: 'dividendos', label: 'Dividendos', category: 'Renda & Patrimônio' },
  { id: 'juros-compostos', label: 'Juros Compostos', category: 'Renda & Patrimônio' },
  { id: 'patrimonio', label: 'Patrimônio', category: 'Renda & Patrimônio' },
  { id: 'risco', label: 'Gestão de Risco', category: 'Risco' },
];

export const CalculatorsPage: React.FC = () => {
  const { isDark } = useTheme();
  const [activeTab, setActiveTab] = useState<CalcTabId>('black-scholes');

  // Shared Options Parameters
  const [spot, setSpot] = useState<number>(38.45);
  const [strike, setStrike] = useState<number>(39.0);
  const [dte, setDte] = useState<number>(22);
  const [iv, setIv] = useState<number>(31.4);
  const [selic, setSelic] = useState<number>(11.75);
  const [optionType, setOptionType] = useState<OptionType>('CALL');
  const [side, setSide] = useState<StrategySide>('COMPRA');
  const [quantity, setQuantity] = useState<number>(500);
  const [entryPremium, setEntryPremium] = useState<number>(1.15);
  const [daysElapsed, setDaysElapsed] = useState<number>(0);
  const [ivShift, setIvShift] = useState<number>(0);

  // Dividends & Wealth Parameters
  const [sharePrice, setSharePrice] = useState<number>(38.45);
  const [annualDivPerShare, setAnnualDivPerShare] = useState<number>(4.8);
  const [sharesOwned, setSharesOwned] = useState<number>(1000);
  const [initialCapital, setInitialCapital] = useState<number>(50000);
  const [monthlyContribution, setMonthlyContribution] = useState<number>(2500);
  const [annualReturn, setAnnualReturn] = useState<number>(13.5);
  const [yearsHorizon, setYearsHorizon] = useState<number>(10);
  const [targetMonthlyIncome, setTargetMonthlyIncome] = useState<number>(6000);

  // Risk Management Parameters
  const [accountEquity, setAccountEquity] = useState<number>(100000);
  const [riskPerTradePct, setRiskPerTradePct] = useState<number>(1.5);
  const [stopLossPerContract, setStopLossPerContract] = useState<number>(0.45);

  const bsmPreview = useMemo(
    () =>
      runBlackScholesAndGreeksPreview({
        spot,
        strike,
        daysToExpiration: dte,
        volatilityPercent: iv,
        riskFreeRatePercent: selic,
        optionType,
      }),
    [spot, strike, dte, iv, selic, optionType]
  );

  const singleLeg: StrategyLeg[] = useMemo(
    () => [
      {
        id: 'calc-leg-1',
        optionTicker: `OPT-${optionType}`,
        side,
        type: optionType,
        strike,
        premium: entryPremium,
        quantity,
        daysToExpiration: dte,
        impliedVolatility: iv,
      },
    ],
    [optionType, side, strike, entryPremium, quantity, dte, iv]
  );

  const payoffPreview = useMemo(
    () =>
      runPayoffAndRoiPreview({
        legs: singleLeg,
        spot,
        riskFreeRatePercent: selic,
        daysElapsed,
        ivShiftPercent: ivShift,
      }),
    [singleLeg, spot, selic, daysElapsed, ivShift]
  );

  const wealthPreview = useMemo(
    () =>
      runCompoundAndPatrimonyPreview({
        initialCapital,
        monthlyContribution,
        annualRatePercent: annualReturn,
        months: yearsHorizon * 12,
        annualDividendYieldPercent: sharePrice > 0 ? (annualDivPerShare / sharePrice) * 100 : 8,
      }),
    [initialCapital, monthlyContribution, annualReturn, yearsHorizon, annualDivPerShare, sharePrice]
  );

  // Derived probabilities (BSM N(d2) ITM proxy)
  const probabilityItm = useMemo(() => {
    const absDelta = Math.abs(bsmPreview.result.delta) * 100;
    return Math.min(99, Math.max(1, absDelta));
  }, [bsmPreview.result.delta]);

  const riskMetrics = useMemo(() => {
    const maxRiskBrl = accountEquity * (riskPerTradePct / 100);
    const suggestedContracts =
      stopLossPerContract > 0 ? Math.floor(maxRiskBrl / stopLossPerContract / 100) * 100 : 0;
    const allocationPct = accountEquity > 0 ? ((suggestedContracts * entryPremium) / accountEquity) * 100 : 0;
    return { maxRiskBrl, suggestedContracts, allocationPct };
  }, [accountEquity, riskPerTradePct, stopLossPerContract, entryPremium]);

  const dividendMetrics = useMemo(() => {
    const dy = sharePrice > 0 ? (annualDivPerShare / sharePrice) * 100 : 0;
    const annualIncome = sharesOwned * annualDivPerShare;
    const monthlyIncome = annualIncome / 12;
    const requiredSharesForTarget =
      annualDivPerShare > 0 ? Math.ceil((targetMonthlyIncome * 12) / annualDivPerShare) : 0;
    const requiredCapitalForTarget = requiredSharesForTarget * sharePrice;
    return { dy, annualIncome, monthlyIncome, requiredSharesForTarget, requiredCapitalForTarget };
  }, [sharePrice, annualDivPerShare, sharesOwned, targetMonthlyIncome]);

  const isOptionsTab = ['payoff', 'roi', 'black-scholes', 'gregas', 'probabilidade', 'cenarios'].includes(
    activeTab
  );
  const isWealthTab = ['dividendos', 'juros-compostos', 'patrimonio'].includes(activeTab);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-blue-200/80 dark:border-blue-500/25 bg-blue-50/85 dark:bg-blue-500/[0.08] backdrop-blur-md px-4 py-3 text-xs text-blue-900 dark:text-blue-200/90 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-blue-950 dark:text-blue-200">Pré-visualização Matemática Local:</strong>{' '}
          {bsmPreview.notice} Cálculos definitivos de ajuste ex-provento, tributação e margem oficial são executados pelo backend FastAPI quando conectado.
        </p>
      </div>

      {/* Calculator Selector */}
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-4">
        <div className="flex items-center gap-2 mb-3">
          <Calculator className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Suíte de Calculadoras Quantitativas e Financeiras (10 Modelos)
          </h2>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {CALC_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Options Calculators */}
      {isOptionsTab && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-4 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Parâmetros da Opção / Estrutura
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="calc-type" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Tipo
                </label>
                <select
                  id="calc-type"
                  value={optionType}
                  onChange={(e) => setOptionType(e.target.value as OptionType)}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="CALL">CALL</option>
                  <option value="PUT">PUT</option>
                </select>
              </div>
              <div>
                <label htmlFor="calc-side" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Direção
                </label>
                <select
                  id="calc-side"
                  value={side}
                  onChange={(e) => setSide(e.target.value as StrategySide)}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                >
                  <option value="COMPRA">COMPRA</option>
                  <option value="VENDA">VENDA</option>
                </select>
              </div>

              <div>
                <label htmlFor="calc-spot" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Spot Ativo (R$)
                </label>
                <input
                  id="calc-spot"
                  type="number"
                  step="0.05"
                  min="0.5"
                  value={spot}
                  onChange={(e) => setSpot(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="calc-strike" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Strike (R$)
                </label>
                <input
                  id="calc-strike"
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={strike}
                  onChange={(e) => setStrike(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="calc-dte" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Dias até Venc.
                </label>
                <input
                  id="calc-dte"
                  type="number"
                  min="1"
                  max="365"
                  value={dte}
                  onChange={(e) => setDte(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="calc-iv" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Volatilidade IV (%)
                </label>
                <input
                  id="calc-iv"
                  type="number"
                  step="0.5"
                  min="5"
                  max="150"
                  value={iv}
                  onChange={(e) => setIv(Math.max(5, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="calc-prem" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Prêmio Entrada (R$)
                </label>
                <input
                  id="calc-prem"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={entryPremium}
                  onChange={(e) => setEntryPremium(Math.max(0.01, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="calc-qty" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Contratos
                </label>
                <input
                  id="calc-qty"
                  type="number"
                  step="100"
                  min="100"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(100, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                <span>Selic (% a.a.)</span>
                <span className="font-mono">{selic.toFixed(2)}%</span>
              </div>
              <input
                type="range"
                min={5}
                max={18}
                step={0.25}
                value={selic}
                onChange={(e) => setSelic(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            {activeTab === 'cenarios' && (
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <span>Dias decorridos (T+N)</span>
                    <span className="font-mono">T+{daysElapsed}d</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={dte}
                    value={daysElapsed}
                    onChange={(e) => setDaysElapsed(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    <span>Choque de IV</span>
                    <span className="font-mono">{ivShift > 0 ? `+${ivShift}` : ivShift} p.p.</span>
                  </div>
                  <input
                    type="range"
                    min={-15}
                    max={25}
                    value={ivShift}
                    onChange={(e) => setIvShift(Number(e.target.value))}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                </div>
              </div>
            )}
          </section>

          <section className="xl:col-span-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <MetricCard
                label="Prêmio Teórico Black-Scholes"
                value={formatBRL(bsmPreview.result.price)}
                delta={
                  entryPremium > 0
                    ? `Dif. ${formatPercent(((bsmPreview.result.price - entryPremium) / entryPremium) * 100)}`
                    : undefined
                }
                deltaTone={bsmPreview.result.price >= entryPremium ? 'positive' : 'negative'}
                subtext="Modelo Europeu (simulação local)"
              />
              <MetricCard
                label="Probabilidade Aprox. ITM"
                value={`${probabilityItm.toFixed(1)}%`}
                delta={`OTM ${(100 - probabilityItm).toFixed(1)}%`}
                deltaTone="info"
                subtext="Proxy via |Delta| Black-Scholes"
              />
              <MetricCard
                label={side === 'COMPRA' ? 'Investimento / Risco Máx.' : 'Crédito Inicial Recebido'}
                value={formatBRL(entryPremium * quantity)}
                delta={
                  payoffPreview.result.metrics.breakEvens.length > 0
                    ? `BE ${formatBRL(payoffPreview.result.metrics.breakEvens[0])}`
                    : 'Sem BE na faixa'
                }
                deltaTone={side === 'COMPRA' ? 'warning' : 'positive'}
                subtext={`ROI est. ${
                  payoffPreview.result.metrics.potentialRoiPercent !== null
                    ? `${payoffPreview.result.metrics.potentialRoiPercent}%`
                    : 'Direcional aberto'
                }`}
              />
            </div>

            <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Gregas Unitárias & Posição ({quantity} contratos)
                </h3>
                <span className="text-[11px] font-mono text-slate-500">
                  S={formatBRL(spot)} · K={formatBRL(strike)} · {dte}d
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs font-mono tabular-nums">
                {[
                  { name: 'Delta (Δ)', unit: bsmPreview.result.delta.toFixed(4), pos: (bsmPreview.result.delta * quantity * (side === 'COMPRA' ? 1 : -1)).toFixed(1) },
                  { name: 'Gamma (Γ)', unit: bsmPreview.result.gamma.toFixed(4), pos: (bsmPreview.result.gamma * quantity * (side === 'COMPRA' ? 1 : -1)).toFixed(2) },
                  { name: 'Theta/dia (Θ)', unit: bsmPreview.result.theta.toFixed(4), pos: formatBRL(bsmPreview.result.theta * quantity * (side === 'COMPRA' ? 1 : -1)) },
                  { name: 'Vega 1% (ν)', unit: bsmPreview.result.vega.toFixed(4), pos: formatBRL(bsmPreview.result.vega * quantity * (side === 'COMPRA' ? 1 : -1)) },
                  { name: 'Rho 1% (ρ)', unit: bsmPreview.result.rho.toFixed(4), pos: formatBRL(bsmPreview.result.rho * quantity * (side === 'COMPRA' ? 1 : -1)) },
                ].map((g) => (
                  <div
                    key={g.name}
                    className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/85 dark:bg-[#0B1120] p-3"
                  >
                    <div className="font-sans text-[11px] text-slate-500">{g.name}</div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {g.unit}
                    </div>
                    <div className="text-[11px] text-blue-600 dark:text-blue-400 mt-0.5">
                      Pos: {g.pos}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Curva de Payoff & Simulação T+{daysElapsed}d
                </h3>
                <span className="text-slate-500 font-mono">{side} {optionType} {formatBRL(strike)}</span>
              </div>
              <PayoffChart
                data={payoffPreview.result.curve}
                referenceSpot={spot}
                breakEvens={payoffPreview.result.metrics.breakEvens}
                height={260}
                showCurrentCurve={activeTab === 'cenarios'}
              />
            </div>
          </section>
        </div>
      )}

      {/* Wealth / Dividends / Compound Calculators */}
      {isWealthTab && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-4 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeTab === 'dividendos'
                ? 'Parâmetros de Dividendos & Renda'
                : 'Parâmetros de Juros Compostos & Patrimônio'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Preço da Ação (R$)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  value={sharePrice}
                  onChange={(e) => setSharePrice(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Provento Anual/Ação (R$)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={annualDivPerShare}
                  onChange={(e) => setAnnualDivPerShare(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Ações em Carteira
                </label>
                <input
                  type="number"
                  step="100"
                  min="0"
                  value={sharesOwned}
                  onChange={(e) => setSharesOwned(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Meta Renda Mensal (R$)
                </label>
                <input
                  type="number"
                  step="500"
                  min="0"
                  value={targetMonthlyIncome}
                  onChange={(e) => setTargetMonthlyIncome(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Capital Inicial (R$)
                </label>
                <input
                  type="number"
                  step="1000"
                  min="0"
                  value={initialCapital}
                  onChange={(e) => setInitialCapital(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Aporte Mensal (R$)
                </label>
                <input
                  type="number"
                  step="250"
                  min="0"
                  value={monthlyContribution}
                  onChange={(e) => setMonthlyContribution(Math.max(0, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Taxa Anual (% a.a.)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="40"
                  value={annualReturn}
                  onChange={(e) => setAnnualReturn(Math.max(1, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Horizonte (Anos)
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  max="40"
                  value={yearsHorizon}
                  onChange={(e) => setYearsHorizon(Math.max(1, Math.min(40, Number(e.target.value))))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </section>

          <section className="xl:col-span-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                label="Dividend Yield Projetado"
                value={`${dividendMetrics.dy.toFixed(2)}%`}
                delta={`${formatBRL(dividendMetrics.monthlyIncome)}/mês atual`}
                deltaTone="positive"
                subtext={`Anual ${formatBRL(dividendMetrics.annualIncome)}`}
              />
              <MetricCard
                label="Patrimônio p/ Meta"
                value={formatBRL(dividendMetrics.requiredCapitalForTarget, 0)}
                delta={`${dividendMetrics.requiredSharesForTarget.toLocaleString('pt-BR')} ações`}
                deltaTone="info"
                subtext={`Meta ${formatBRL(targetMonthlyIncome)}/mês`}
              />
              <MetricCard
                label={`Patrimônio em ${yearsHorizon} anos`}
                value={formatBRL(wealthPreview.result.finalBalance, 0)}
                delta={`Juros ${formatBRL(wealthPreview.result.totalInterestGain, 0)}`}
                deltaTone="positive"
                subtext={`Aportado ${formatBRL(wealthPreview.result.totalContributed, 0)}`}
              />
              <MetricCard
                label="Renda Passiva Final Est."
                value={formatBRL(wealthPreview.result.projectedMonthlyDividend)}
                delta="Por mês (projeção)"
                deltaTone="info"
                subtext="Baseado no DY configurado"
              />
            </div>

            <div className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Curva de Evolução Patrimonial (Projeção Composta)
                </h3>
                <span className="text-[11px] text-slate-500">{wealthPreview.notice}</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={wealthPreview.result.series}>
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
                      stroke="#64748B"
                      tick={{ fontSize: 11, fill: isDark ? '#94A3B8' : '#475569' }}
                      tickFormatter={(v) => `R$ ${(Number(v) / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                        border: isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(15,23,42,0.12)',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: isDark ? '#F8FAFC' : '#0F172A',
                      }}
                      formatter={(val: unknown) => formatBRL(Number(val))}
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      name="Patrimônio Projetado"
                      stroke="#10B981"
                      fill="#10B981"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="contributed"
                      name="Total Aportado"
                      stroke="#3B82F6"
                      fill="#3B82F6"
                      fillOpacity={0.12}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Risk Management Calculator */}
      {activeTab === 'risco' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <section className="xl:col-span-5 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Dimensionamento de Posição e Risco
              </h3>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Patrimônio Total para Alocação (R$)
                </label>
                <input
                  type="number"
                  step="5000"
                  min="1000"
                  value={accountEquity}
                  onChange={(e) => setAccountEquity(Math.max(1000, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Risco Máximo por Operação (%)
                </label>
                <input
                  type="number"
                  step="0.25"
                  min="0.25"
                  max="10"
                  value={riskPerTradePct}
                  onChange={(e) => setRiskPerTradePct(Math.max(0.25, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  Stop Técnico por Opção (R$)
                </label>
                <input
                  type="number"
                  step="0.05"
                  min="0.05"
                  value={stopLossPerContract}
                  onChange={(e) => setStopLossPerContract(Math.max(0.05, Number(e.target.value)))}
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </section>

          <section className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label="Orçamento de Risco / Trade"
              value={formatBRL(riskMetrics.maxRiskBrl)}
              delta={`${riskPerTradePct.toFixed(2)}% do patrimônio`}
              deltaTone="warning"
              subtext="Perda máxima tolerada"
            />
            <MetricCard
              label="Lote Máximo Sugerido (B3)"
              value={`${riskMetrics.suggestedContracts.toLocaleString('pt-BR')} opc`}
              delta="Múltiplos de 100"
              deltaTone="info"
              subtext={`Stop de ${formatBRL(stopLossPerContract)}/unid.`}
            />
            <MetricCard
              label="Desembolso Estimado"
              value={formatBRL(riskMetrics.suggestedContracts * entryPremium)}
              delta={`${riskMetrics.allocationPct.toFixed(2)}% do capital`}
              deltaTone="positive"
              subtext={`Prêmio ref. ${formatBRL(entryPremium)}`}
            />
          </section>
        </div>
      )}
    </div>
  );
};
