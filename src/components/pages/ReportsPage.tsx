import React, { useMemo, useState } from 'react';
import { Download, Printer, FileSpreadsheet } from 'lucide-react';
import {
  DEMO_ASSETS,
  DEMO_OPPORTUNITIES,
  DEMO_OVERVIEW,
  DEMO_RISK_SUMMARY,
  DEMO_STRATEGIES_CATALOG,
  REPORT_DEFINITIONS,
} from '../../data/demoMarketData';
import { ReportCategory } from '../../types/reports';
import { downloadCSV, triggerPrintPDFReport } from '../../utils/exporters';
import { formatBRL, formatDateBR, formatPercent } from '../../utils/formatters';
import { DemoDataBanner } from '../common/DemoDataBanner';

export const ReportsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory>('oportunidades');

  const activeReport = useMemo(
    () => REPORT_DEFINITIONS.find((r) => r.category === selectedCategory) ?? REPORT_DEFINITIONS[0],
    [selectedCategory]
  );

  const exportTableData = useMemo(() => {
    switch (selectedCategory) {
      case 'oportunidades':
        return {
          filename: 'b3_opcoes_pro_oportunidades_demo.csv',
          headers: ['Rank', 'Opcao', 'Ativo', 'Tipo', 'Vencimento', 'Strike', 'Premio', 'IV_%', 'Prob_%', 'ROI_Pot_%', 'Risco'],
          rows: DEMO_OPPORTUNITIES.map((o) => [
            o.rankPosition,
            o.optionTicker,
            o.underlyingTicker,
            o.optionType,
            formatDateBR(o.expirationDate),
            o.strike.toFixed(2),
            o.premium.toFixed(2),
            o.impliedVolatility.toFixed(1),
            o.estimatedProbability.toFixed(1),
            o.potentialRoi.toFixed(1),
            o.riskLevel,
          ]),
        };
      case 'estrategias':
        return {
          filename: 'b3_opcoes_pro_estrategias.csv',
          headers: ['Estrategia', 'Cenario', 'Perfil_Risco', 'Pernas', 'Ganho_Maximo', 'Risco_Maximo', 'Break_Even'],
          rows: DEMO_STRATEGIES_CATALOG.map((s) => [
            s.name,
            s.outlook,
            s.riskProfile,
            s.legsCount,
            s.maxGainDescription,
            s.maxRiskDescription,
            s.breakEvenDescription,
          ]),
        };
      case 'riscos':
        return {
          filename: 'b3_opcoes_pro_risco_estresse_demo.csv',
          headers: ['Cenario', 'Choque_Spot_%', 'Choque_IV_pp', 'Dias', 'PnL_Estimado_BRL', 'Retorno_Risco_%', 'Severidade'],
          rows: DEMO_RISK_SUMMARY.stressScenarios.map((sc) => [
            sc.label,
            sc.spotShockPercent,
            sc.ivShockPercent,
            sc.daysElapsed,
            sc.estimatedPnl.toFixed(2),
            sc.estimatedReturnOnRisk.toFixed(1),
            sc.severity,
          ]),
        };
      case 'desempenho':
        return {
          filename: 'b3_opcoes_pro_desempenho_simulado.csv',
          headers: ['Periodo', 'Carteira_Simulada_Base100', 'IBOV_Ref', 'CDI_Ref'],
          rows: DEMO_OVERVIEW.performanceSeries.map((p) => [
            p.label,
            p.portfolioSimulated.toFixed(2),
            p.ibovBenchmark.toFixed(2),
            p.cdiBenchmark.toFixed(2),
          ]),
        };
      case 'comparativos':
        return {
          filename: 'b3_opcoes_pro_comparativo_ativos_demo.csv',
          headers: ['Ticker', 'Empresa', 'Cotacao_BRL', 'Variacao_%', 'IV_Atual_%', 'IV_Rank', 'HV20_%', 'Vies'],
          rows: DEMO_ASSETS.map((a) => [
            a.ticker,
            a.companyName,
            a.spotPrice.toFixed(2),
            a.changePercent.toFixed(2),
            a.ivCurrent.toFixed(1),
            a.ivRank,
            a.hv20.toFixed(1),
            a.technical.trendBias,
          ]),
        };
      case 'backtesting':
      default:
        return {
          filename: 'b3_opcoes_pro_backtesting.csv',
          headers: ['Status', 'Observacao'],
          rows: [['Pendente de Backend', 'Requer base historica B3 via FastAPI + Turso']],
        };
    }
  }, [selectedCategory]);

  const handleDownloadCsv = () => {
    if (!activeReport.supportsCsv) return;
    downloadCSV(exportTableData.filename, exportTableData.headers, exportTableData.rows);
  };

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Central de exportação CSV e impressão PDF (dados demonstrativos sinalizados)" />

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 no-print">
        {REPORT_DEFINITIONS.map((rep) => {
          const isSelected = rep.category === selectedCategory;
          return (
            <button
              key={rep.id}
              type="button"
              onClick={() => setSelectedCategory(rep.category)}
              className={`text-left rounded-xl border p-4 module-card-fx cursor-pointer ${
                isSelected
                  ? 'bg-blue-50/85 dark:bg-[#162036]/85 backdrop-blur-md border-blue-400 dark:border-blue-500/50 shadow-[0_6px_20px_-6px_rgba(37,99,235,0.25)]'
                  : 'module-glass border-slate-200/85 dark:border-white/[0.09] hover:border-blue-300 dark:hover:border-blue-500/35'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{rep.title}</h3>
                <FileSpreadsheet className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">{rep.description}</p>
              <div className="mt-2.5 text-[11px] text-slate-500">{rep.dataScopeLabel}</div>
            </button>
          );
        })}
      </section>

      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{activeReport.title}</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Escopo: {activeReport.dataScopeLabel} · Colunas: {activeReport.fieldsIncluded.join(', ')}
            </p>
          </div>

          <div className="flex items-center gap-2.5 no-print">
            <button
              type="button"
              disabled={!activeReport.supportsCsv}
              onClick={handleDownloadCsv}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>
            <button
              type="button"
              onClick={triggerPrintPDFReport}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-white/[0.12] bg-slate-50 dark:bg-[#161F33] px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E293B] transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Imprimir / PDF</span>
            </button>
          </div>
        </div>

        {activeReport.requiresBackendHistorical ? (
          <div className="p-8 text-center space-y-2">
            <div className="text-sm font-semibold text-amber-600 dark:text-amber-300">
              Relatório de Backtesting aguarda integração histórica B3
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
              Para manter rigor quantitativo, não exportamos resultados históricos fictícios. Conecte o backend FastAPI + Turso nas Configurações para habilitar séries e exportações reais de backtesting.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                  {exportTableData.headers.map((h) => (
                    <th key={h} className="py-3 px-4 whitespace-nowrap">
                      {h.replace(/_/g, ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs font-mono tabular-nums">
                {exportTableData.rows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-white/[0.02]">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="py-2.5 px-4 text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {typeof cell === 'number'
                          ? cell.toLocaleString('pt-BR')
                          : selectedCategory === 'comparativos' && cIdx === 2
                          ? formatBRL(Number(cell))
                          : selectedCategory === 'comparativos' && cIdx === 3
                          ? formatPercent(Number(cell))
                          : String(cell)}
                      </td>
                    ))}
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
