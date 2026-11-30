import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, Briefcase, FileSpreadsheet, ShieldAlert } from 'lucide-react';
import { fetchPortfolioPositions } from '../../services/portfolioService';
import { fetchRiskSummary } from '../../services/riskService';
import { PortfolioStrategyPosition } from '../../types/portfolio';
import { RiskExposureSummary } from '../../types/risk';
import { formatBRL, formatDateBR } from '../../utils/formatters';
import { DataStateView } from '../common/DataStateView';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { MetricCard } from '../common/MetricCard';
import { SyncStatusBar } from '../common/SyncStatusBar';

export const PortfolioPage: React.FC = () => {
  const navigate = useNavigate();
  const [positions, setPositions] = useState<PortfolioStrategyPosition[]>([]);
  const [riskSummary, setRiskSummary] = useState<RiskExposureSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncMeta, setSyncMeta] = useState({
    sourceLabel: 'Carteira Simulada Demonstrativa',
    isDemonstrative: true,
    fetchedAt: '',
  });

  const loadPortfolio = async () => {
    setIsLoading(true);
    setError(null);
    const [posRes, riskRes] = await Promise.all([fetchPortfolioPositions(), fetchRiskSummary()]);
    if (posRes.error || !posRes.data) {
      setError(posRes.error?.message ?? 'Erro ao carregar posições da carteira.');
    } else {
      setPositions(posRes.data);
      setRiskSummary(riskRes.data);
      setSyncMeta({
        sourceLabel: posRes.sourceLabel,
        isDemonstrative: posRes.isDemonstrative,
        fetchedAt: posRes.fetchedAt,
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadPortfolio();
  }, []);

  const totals = useMemo(() => {
    const invested = positions.reduce((acc, p) => acc + p.investedAmount, 0);
    const credit = positions.reduce((acc, p) => acc + p.creditReceived, 0);
    const maxProfit = positions.reduce(
      (acc, p) => acc + (typeof p.maxProfit === 'number' ? p.maxProfit : 0),
      0
    );
    const netDelta = positions.reduce((acc, p) => acc + p.greeks.delta, 0);
    const netTheta = positions.reduce((acc, p) => acc + p.greeks.theta, 0);
    return { invested, credit, maxProfit, netDelta, netTheta };
  }, [positions]);

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Carteira simulada de estratégias com opções B3, exposição consolidada e gregas" />

      <SyncStatusBar
        sourceLabel={syncMeta.sourceLabel}
        isDemonstrative={syncMeta.isDemonstrative}
        lastSyncedAt={syncMeta.fetchedAt}
        isRefreshing={isLoading}
        onRefresh={loadPortfolio}
      />

      <DataStateView isLoading={isLoading} error={error} isEmpty={positions.length === 0} onRetry={loadPortfolio}>
        <div className="space-y-6">
          {/* Portfolio KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard
              label="Capital / Garantia Alocada"
              value={formatBRL(totals.invested, 0)}
              delta={`${positions.length} estratégias ativas`}
              deltaTone="info"
              subtext="Soma simulada das posições"
            />
            <MetricCard
              label="Crédito Líquido Recebido"
              value={formatBRL(totals.credit, 0)}
              delta={`Lucro máx. ${formatBRL(totals.maxProfit, 0)}`}
              deltaTone="positive"
              subtext="Estruturas de crédito e cobertas"
            />
            <MetricCard
              label="Gregas Líquidas da Carteira"
              value={`Δ ${totals.netDelta.toFixed(1)}`}
              delta={`Θ ${totals.netTheta >= 0 ? '+' : ''}${formatBRL(totals.netTheta)}/dia`}
              deltaTone={totals.netTheta >= 0 ? 'positive' : 'negative'}
              subtext="Sensibilidade direcional e temporal"
            />
            <MetricCard
              label="Exposição ao Risco Máximo"
              value={formatBRL(riskSummary?.capitalAtRisk ?? 18600, 0)}
              delta={riskSummary ? `R/R ${riskSummary.riskRewardRatio.toFixed(2)}:1` : 'Controlado'}
              deltaTone="warning"
              subtext="Ver matriz de estresse completa"
              onClick={() => navigate('/risco')}
            />
          </div>

          {/* Positions Table (Desktop) */}
          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Posições e Estruturas em Acompanhamento
                </h2>
              </div>
              <Link
                to="/laboratorio"
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
              >
                + Nova Estrutura no Laboratório
              </Link>
            </div>

            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                    <th className="py-3 px-4">Estratégia / Ativo</th>
                    <th className="py-3 px-3 text-right">Contratos</th>
                    <th className="py-3 px-3">Vencimento</th>
                    <th className="py-3 px-3 text-right">Entrada / Inv.</th>
                    <th className="py-3 px-3 text-right">Crédito</th>
                    <th className="py-3 px-3 text-right">Lucro Máx.</th>
                    <th className="py-3 px-3 text-right">Perda Máx.</th>
                    <th className="py-3 px-3">Break-even</th>
                    <th className="py-3 px-3 text-right">ROI / Prob.</th>
                    <th className="py-3 px-3 text-right">Gregas (Δ / Θ)</th>
                    <th className="py-3 px-3 text-right">Liq.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs">
                  {positions.map((pos) => (
                    <tr
                      key={pos.id}
                      onClick={() => navigate(`/ativos/${pos.underlyingTicker}`)}
                      className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {pos.strategyName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">
                          {pos.underlyingTicker} · {pos.status}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {pos.contractsCount.toLocaleString('pt-BR')}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums whitespace-nowrap text-slate-700 dark:text-slate-300">
                        <div>{formatDateBR(pos.expirationDate)}</div>
                        <div className="text-[11px] text-slate-500">{pos.daysToExpiration}d</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="text-slate-800 dark:text-slate-200">{formatBRL(pos.entryPrice)}</div>
                        <div className="text-[11px] text-slate-500">{formatBRL(pos.investedAmount, 0)}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                        {formatBRL(pos.creditReceived, 0)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                        {pos.maxProfit === 'Ilimitado' ? 'Ilimitado' : formatBRL(pos.maxProfit, 0)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-rose-600 dark:text-rose-400">
                        {pos.maxLoss === 'Ilimitada' ? 'Ilimitada' : formatBRL(pos.maxLoss, 0)}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap">
                        {pos.breakEvenLabel}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-semibold text-blue-600 dark:text-blue-400">
                          +{pos.potentialRoiPercent.toFixed(1)}%
                        </div>
                        <div className="text-[11px] text-slate-500">{pos.estimatedProbability.toFixed(1)}%</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-700 dark:text-slate-300">
                        <div>Δ {pos.greeks.delta.toFixed(1)}</div>
                        <div className={pos.greeks.theta >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                          Θ {pos.greeks.theta >= 0 ? '+' : ''}{pos.greeks.theta.toFixed(1)}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {pos.liquidityScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="lg:hidden divide-y divide-slate-200/80 dark:divide-white/[0.06]">
              {positions.map((pos) => (
                <div key={pos.id} className="p-4 space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{pos.strategyName}</div>
                      <div className="text-[11px] font-mono text-slate-500">
                        {pos.underlyingTicker} · {pos.contractsCount} contr. · Venc. {formatDateBR(pos.expirationDate)}
                      </div>
                    </div>
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      +{pos.potentialRoiPercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono tabular-nums text-[11px]">
                    <div>
                      <span className="text-slate-500 block font-sans">Lucro Máx.</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {pos.maxProfit === 'Ilimitado' ? 'Ilimitado' : formatBRL(pos.maxProfit, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-sans">Perda Máx.</span>
                      <span className="text-rose-600 dark:text-rose-400 font-semibold">
                        {pos.maxLoss === 'Ilimitada' ? 'Ilimitada' : formatBRL(pos.maxLoss, 0)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block font-sans">Break-even</span>
                      <span className="text-slate-800 dark:text-slate-200">{pos.breakEvenLabel}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Complementary Deep Tools */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/risco"
              className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Gestão de Risco & Estresse
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Matriz de choques Spot x IV e limites setoriais
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </Link>

            <Link
              to="/monitoramento"
              className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Watchlist & Monitoramento
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Regras de gatilho de IV Rank, preço e alertas
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </Link>

            <Link
              to="/relatorios"
              className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <FileSpreadsheet className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Relatórios & Exportação
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Exportar posições e oportunidades em CSV ou PDF
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </DataStateView>
    </div>
  );
};
