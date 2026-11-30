import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { fetchRiskSummary } from '../../services/riskService';
import { RiskExposureSummary } from '../../types/risk';
import { formatBRL, formatPercent } from '../../utils/formatters';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { MetricCard } from '../common/MetricCard';

export const RiskManagementPage: React.FC = () => {
  const { isDark } = useTheme();
  const [riskData, setRiskData] = useState<RiskExposureSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [customSpotShock, setCustomSpotShock] = useState(-10);
  const [customIvShock, setCustomIvShock] = useState(8);
  const [customDaysElapsed, setCustomDaysElapsed] = useState(5);

  const loadRisk = async () => {
    setIsLoading(true);
    setError(null);
    const res = await fetchRiskSummary();
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao carregar gestão de risco.');
    } else {
      setRiskData(res.data);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadRisk();
  }, []);

  const customStressEstimate = useMemo(() => {
    if (!riskData) return { pnl: 0, impactPercent: 0 };
    const avgSpotProxy = 48;
    const dS = avgSpotProxy * (customSpotShock / 100);
    const deltaPnl = riskData.greeks.delta * dS;
    const gammaPnl = 0.5 * riskData.greeks.gamma * dS * dS;
    const vegaPnl = riskData.greeks.vega * customIvShock;
    const thetaPnl = riskData.greeks.theta * customDaysElapsed;
    const pnl = Number((deltaPnl + gammaPnl + vegaPnl + thetaPnl).toFixed(2));
    const impactPercent =
      riskData.capitalAtRisk > 0 ? Number(((pnl / riskData.capitalAtRisk) * 100).toFixed(1)) : 0;
    return { pnl, impactPercent };
  }, [riskData, customSpotShock, customIvShock, customDaysElapsed]);

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Painel demonstrativo de exposição financeira, gregas e cenários de estresse" />

      <DataStateView isLoading={isLoading} error={error} isEmpty={!riskData} onRetry={loadRisk}>
        {riskData && (
          <div className="space-y-6">
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <MetricCard
                label="Exposição Nocional Total"
                value={formatBRL(riskData.totalNotionalExposure, 0)}
                delta={`Margem est. ${formatBRL(riskData.marginEstimated, 0)}`}
                deltaTone="info"
                subtext="Soma nocional das estruturas simuladas"
              />
              <MetricCard
                label="Risco Máximo / Perda Potencial"
                value={formatBRL(riskData.maxTheoreticalLoss, 0)}
                delta={`${((riskData.maxTheoreticalLoss / riskData.totalNotionalExposure) * 100).toFixed(1)}% do nocional`}
                deltaTone="negative"
                subtext="Capital máximo em risco no vencimento"
              />
              <MetricCard
                label="Relação Risco / Retorno"
                value={`${riskData.riskRewardRatio.toFixed(2)} : 1`}
                delta={`Alvo ${formatBRL(riskData.potentialGainTarget, 0)}`}
                deltaTone="positive"
                subtext="Retorno potencial vs. perda máxima"
              />
              <MetricCard
                label="Volatilidade Implícita Média"
                value={`${riskData.greeks.weightedIV.toFixed(1)}%`}
                delta="Ponderada por exposição"
                deltaTone="warning"
                subtext="Sensibilidade consolidada a choques de IV"
              />
            </section>

            <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Gregas Consolidadas da Carteira Simulada
                </h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Sensibilidades teóricas de 1ª e 2ª ordem
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  {
                    name: 'Delta (Δ)',
                    val: riskData.greeks.delta.toFixed(1),
                    desc: 'Exposição direcional equivalente em ações',
                    tone: 'text-blue-600 dark:text-blue-400',
                  },
                  {
                    name: 'Gamma (Γ)',
                    val: riskData.greeks.gamma.toFixed(2),
                    desc: 'Aceleração do Delta por R$ 1,00 no ativo',
                    tone: 'text-emerald-600 dark:text-emerald-400',
                  },
                  {
                    name: 'Theta (Θ)',
                    val: `${riskData.greeks.theta >= 0 ? '+' : ''}${formatBRL(riskData.greeks.theta)}`,
                    desc: 'Decaimento temporal estimado por dia',
                    tone:
                      riskData.greeks.theta >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400',
                  },
                  {
                    name: 'Vega (ν)',
                    val: formatBRL(riskData.greeks.vega),
                    desc: 'Impacto por +1 p.p. na volatilidade implícita',
                    tone:
                      riskData.greeks.vega >= 0
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-amber-600 dark:text-amber-400',
                  },
                  {
                    name: 'Rho (ρ)',
                    val: formatBRL(riskData.greeks.rho),
                    desc: 'Sensibilidade por +1 p.p. na taxa de juros',
                    tone: 'text-slate-800 dark:text-slate-200',
                  },
                ].map((g) => (
                  <div
                    key={g.name}
                    className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-3.5"
                  >
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">{g.name}</div>
                    <div className={`text-lg font-semibold font-mono tabular-nums mt-1 ${g.tone}`}>
                      {g.val}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 leading-snug">{g.desc}</div>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              <section className="xl:col-span-7 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-1">
                  Exposição Nocional vs. Risco Máximo por Ativo
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                  Concentração demonstrativa por ativo-objeto
                </p>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={riskData.assetBreakdown}>
                      <CartesianGrid
                        stroke={isDark ? 'rgba(148,163,184,0.10)' : 'rgba(15,23,42,0.08)'}
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        dataKey="ticker"
                        stroke="#64748B"
                        tick={{ fontSize: 12, fill: isDark ? '#CBD5E1' : '#334155' }}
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
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="exposureValue" name="Exposição Nocional" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="maxRiskValue" name="Risco Máximo" fill="#EF4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="xl:col-span-5 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Simulador Interativo de Estresse
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Aproximação matemática por expansão Delta-Gamma-Vega-Theta.
                  </p>
                </div>

                <div className="space-y-3.5">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-700 dark:text-slate-300">Choque nos preços Spot</span>
                      <span className="font-mono text-slate-900 dark:text-slate-100">
                        {formatPercent(customSpotShock, true, 0)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-25}
                      max={25}
                      step={1}
                      value={customSpotShock}
                      onChange={(e) => setCustomSpotShock(Number(e.target.value))}
                      className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-700 dark:text-slate-300">Choque de Volatilidade Implícita</span>
                      <span className="font-mono text-amber-600 dark:text-amber-300">
                        {customIvShock > 0 ? `+${customIvShock}` : customIvShock} p.p.
                      </span>
                    </div>
                    <input
                      type="range"
                      min={-15}
                      max={25}
                      step={1}
                      value={customIvShock}
                      onChange={(e) => setCustomIvShock(Number(e.target.value))}
                      className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-700 dark:text-slate-300">Horizonte temporal</span>
                      <span className="font-mono text-blue-600 dark:text-blue-300">{customDaysElapsed} dias</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      step={1}
                      value={customDaysElapsed}
                      onChange={(e) => setCustomDaysElapsed(Number(e.target.value))}
                      className="w-full accent-blue-600 dark:accent-blue-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#0B1120] p-4 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">Impacto P&amp;L Estimado</div>
                    <div
                      className={`text-xl font-bold font-mono tabular-nums mt-0.5 ${
                        customStressEstimate.pnl >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {customStressEstimate.pnl >= 0 ? '+' : ''}
                      {formatBRL(customStressEstimate.pnl)}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="text-xs text-slate-500 dark:text-slate-400">Sobre risco</div>
                    <div
                      className={`text-sm font-semibold ${
                        customStressEstimate.impactPercent >= 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {formatPercent(customStressEstimate.impactPercent, true, 1)}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08]">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Matriz de Cenários de Estresse
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                      <th className="py-3 px-4">Cenário</th>
                      <th className="py-3 px-4 text-right">Choque Spot</th>
                      <th className="py-3 px-4 text-right">Choque IV</th>
                      <th className="py-3 px-4 text-right">Dias</th>
                      <th className="py-3 px-4 text-right">Resultado Estimado</th>
                      <th className="py-3 px-4 text-right">Retorno s/ Risco</th>
                      <th className="py-3 px-4 text-right">Classificação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs font-mono tabular-nums">
                    {riskData.stressScenarios.map((sc) => (
                      <tr key={sc.id} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                        <td className="py-3 px-4 font-sans font-medium text-slate-800 dark:text-slate-200">
                          {sc.label}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">
                          {formatPercent(sc.spotShockPercent, true, 0)}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 dark:text-slate-300">
                          {sc.ivShockPercent > 0 ? `+${sc.ivShockPercent}` : sc.ivShockPercent} p.p.
                        </td>
                        <td className="py-3 px-4 text-right text-slate-500 dark:text-slate-400">{sc.daysElapsed}d</td>
                        <td
                          className={`py-3 px-4 text-right font-semibold ${
                            sc.estimatedPnl >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {sc.estimatedPnl >= 0 ? '+' : ''}
                          {formatBRL(sc.estimatedPnl)}
                        </td>
                        <td
                          className={`py-3 px-4 text-right ${
                            sc.estimatedReturnOnRisk >= 0
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {formatPercent(sc.estimatedReturnOnRisk, true, 1)}
                        </td>
                        <td className="py-3 px-4 text-right font-sans">
                          <span
                            className={
                              sc.severity === 'Favorável'
                                ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                                : sc.severity === 'Atenção'
                                ? 'text-amber-600 dark:text-amber-400 font-medium'
                                : 'text-rose-600 dark:text-rose-400 font-medium'
                            }
                          >
                            {sc.severity}
                          </span>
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
