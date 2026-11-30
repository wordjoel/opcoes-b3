import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, CheckSquare, Scale, Square } from 'lucide-react';
import { DEMO_B3_UNIVERSE } from '../../data/demoExtendedData';
import { DEMO_OPPORTUNITIES, DEMO_OPTION_CHAIN } from '../../data/demoMarketData';
import { RankingCategory, RankingEntry } from '../../types/rankings';
import { formatBRL, formatCompactCurrency, formatPercent } from '../../utils/formatters';
import { DemoDataBanner } from '../common/DemoDataBanner';

const RANKING_TABS: Array<{ id: RankingCategory; label: string }> = [
  { id: 'melhores_oportunidades', label: 'Melhores Oportunidades' },
  { id: 'maior_roi', label: 'Maior ROI' },
  { id: 'melhor_risco_retorno', label: 'Melhor Risco / Retorno' },
  { id: 'maior_probabilidade', label: 'Maior Probabilidade' },
  { id: 'maior_liquidez', label: 'Maior Liquidez' },
  { id: 'maior_volatilidade', label: 'Maior Volatilidade' },
  { id: 'mais_negociadas', label: 'Opções Mais Negociadas' },
  { id: 'maiores_altas_quedas', label: 'Altas e Quedas' },
  { id: 'dividend_yield', label: 'Dividend Yield' },
  { id: 'fundamentalista', label: 'Fundamentalistas' },
];

export const RankingsPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<RankingCategory>('melhores_oportunidades');
  const [compareSymbols, setCompareSymbols] = useState<string[]>([]);

  const entries = useMemo<RankingEntry[]>(() => {
    switch (activeCategory) {
      case 'melhores_oportunidades':
        return [...DEMO_OPPORTUNITIES]
          .sort((a, b) => a.rankPosition - b.rankPosition)
          .map((o, i) => ({
            rank: i + 1,
            symbol: o.optionTicker,
            underlyingTicker: o.underlyingTicker,
            subtitle: `${o.optionType} · ${o.strategyHint}`,
            primaryMetricLabel: 'ROI / Prob.',
            primaryMetricValue: `${formatPercent(o.potentialRoi, true, 1)} (${o.estimatedProbability.toFixed(0)}%)`,
            primaryNumeric: o.potentialRoi,
            secondaryMetricLabel: 'R/R · Liq.',
            secondaryMetricValue: `${o.riskRewardRatio.toFixed(2)}:1 · ${o.liquidityScore}/100`,
            riskOrTag: o.classificationTier,
            tone: 'positive',
            targetRoute: `/laboratorio?ticker=${o.underlyingTicker}&option=${o.optionTicker}`,
            isDemonstrative: true,
          }));
      case 'maior_roi':
        return [...DEMO_OPPORTUNITIES]
          .sort((a, b) => b.potentialRoi - a.potentialRoi)
          .map((o, i) => ({
            rank: i + 1,
            symbol: o.optionTicker,
            underlyingTicker: o.underlyingTicker,
            subtitle: `${o.underlyingTicker} · Strike ${formatBRL(o.strike)}`,
            primaryMetricLabel: 'ROI Potencial',
            primaryMetricValue: formatPercent(o.potentialRoi, true, 1),
            primaryNumeric: o.potentialRoi,
            secondaryMetricLabel: 'Prêmio',
            secondaryMetricValue: formatBRL(o.premium),
            riskOrTag: o.riskLevel,
            tone: 'positive',
            targetRoute: `/laboratorio?ticker=${o.underlyingTicker}&option=${o.optionTicker}`,
            isDemonstrative: true,
          }));
      case 'melhor_risco_retorno':
        return [...DEMO_OPPORTUNITIES]
          .sort((a, b) => b.riskRewardRatio - a.riskRewardRatio)
          .map((o, i) => ({
            rank: i + 1,
            symbol: o.optionTicker,
            underlyingTicker: o.underlyingTicker,
            subtitle: o.strategyHint,
            primaryMetricLabel: 'Relação R/R',
            primaryMetricValue: `${o.riskRewardRatio.toFixed(2)} : 1`,
            primaryNumeric: o.riskRewardRatio,
            secondaryMetricLabel: 'Risco Máx./Ctr',
            secondaryMetricValue: formatBRL(o.maxRiskPerContract),
            riskOrTag: o.riskLevel,
            tone: 'info',
            targetRoute: `/laboratorio?ticker=${o.underlyingTicker}&option=${o.optionTicker}`,
            isDemonstrative: true,
          }));
      case 'maior_probabilidade':
        return [...DEMO_OPPORTUNITIES]
          .sort((a, b) => b.estimatedProbability - a.estimatedProbability)
          .map((o, i) => ({
            rank: i + 1,
            symbol: o.optionTicker,
            underlyingTicker: o.underlyingTicker,
            subtitle: `${o.optionType} · ${o.moneyness}`,
            primaryMetricLabel: 'Prob. Estimada',
            primaryMetricValue: `${o.estimatedProbability.toFixed(1)}%`,
            primaryNumeric: o.estimatedProbability,
            secondaryMetricLabel: 'Delta',
            secondaryMetricValue: o.delta.toFixed(2),
            riskOrTag: o.classificationTier,
            tone: 'positive',
            targetRoute: `/ativos/${o.underlyingTicker}`,
            isDemonstrative: true,
          }));
      case 'maior_liquidez':
        return [...DEMO_B3_UNIVERSE]
          .sort((a, b) => b.liquidityScore - a.liquidityScore)
          .map((a, i) => ({
            rank: i + 1,
            symbol: a.ticker,
            underlyingTicker: a.ticker,
            subtitle: `${a.companyName} · ${a.sector}`,
            primaryMetricLabel: 'Score Liquidez',
            primaryMetricValue: `${a.liquidityScore}/100`,
            primaryNumeric: a.liquidityScore,
            secondaryMetricLabel: 'Volume Dia',
            secondaryMetricValue: formatCompactCurrency(a.volumeFinancial),
            riskOrTag: a.hasOptions ? `${a.optionsCount} séries` : 'Sem opções',
            tone: 'info',
            targetRoute: `/ativos/${a.ticker}`,
            isDemonstrative: true,
          }));
      case 'maior_volatilidade':
        return [...DEMO_B3_UNIVERSE]
          .sort((a, b) => b.ivCurrent - a.ivCurrent)
          .map((a, i) => ({
            rank: i + 1,
            symbol: a.ticker,
            underlyingTicker: a.ticker,
            subtitle: `${a.companyName} · HV20 ${a.hv20.toFixed(1)}%`,
            primaryMetricLabel: 'IV Atual',
            primaryMetricValue: `${a.ivCurrent.toFixed(1)}%`,
            primaryNumeric: a.ivCurrent,
            secondaryMetricLabel: 'IV Rank',
            secondaryMetricValue: `${a.ivRank}/100`,
            riskOrTag: a.ivRank >= 60 ? 'IV Elevada' : 'Moderada',
            tone: a.ivRank >= 60 ? 'warning' : 'neutral',
            targetRoute: `/ativos/${a.ticker}`,
            isDemonstrative: true,
          }));
      case 'mais_negociadas':
        return [...DEMO_OPTION_CHAIN]
          .sort((a, b) => b.volumeFinancial - a.volumeFinancial)
          .slice(0, 10)
          .map((opt, i) => ({
            rank: i + 1,
            symbol: opt.ticker,
            underlyingTicker: opt.underlyingTicker,
            subtitle: `${opt.underlyingTicker} · ${opt.type} Strike ${formatBRL(opt.strike)}`,
            primaryMetricLabel: 'Volume Opção',
            primaryMetricValue: formatCompactCurrency(opt.volumeFinancial),
            primaryNumeric: opt.volumeFinancial,
            secondaryMetricLabel: 'Open Interest',
            secondaryMetricValue: opt.openInterest.toLocaleString('pt-BR'),
            riskOrTag: `${opt.tradesCount.toLocaleString('pt-BR')} neg.`,
            tone: 'info',
            targetRoute: `/laboratorio?ticker=${opt.underlyingTicker}&option=${opt.ticker}`,
            isDemonstrative: true,
          }));
      case 'maiores_altas_quedas':
        return [...DEMO_B3_UNIVERSE]
          .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
          .map((a, i) => ({
            rank: i + 1,
            symbol: a.ticker,
            underlyingTicker: a.ticker,
            subtitle: `${a.companyName} · ${formatBRL(a.spotPrice)}`,
            primaryMetricLabel: 'Variação Dia',
            primaryMetricValue: formatPercent(a.changePercent),
            primaryNumeric: a.changePercent,
            secondaryMetricLabel: 'IV Atual',
            secondaryMetricValue: `${a.ivCurrent.toFixed(1)}%`,
            riskOrTag: a.changePercent >= 0 ? 'Alta' : 'Queda',
            tone: a.changePercent >= 0 ? 'positive' : 'negative',
            targetRoute: `/ativos/${a.ticker}`,
            isDemonstrative: true,
          }));
      case 'dividend_yield':
        return [...DEMO_B3_UNIVERSE]
          .sort((a, b) => b.fundamental.dividendYield12m - a.fundamental.dividendYield12m)
          .map((a, i) => ({
            rank: i + 1,
            symbol: a.ticker,
            underlyingTicker: a.ticker,
            subtitle: `${a.companyName} · ${a.sector}`,
            primaryMetricLabel: 'DY 12 meses',
            primaryMetricValue: `${a.fundamental.dividendYield12m.toFixed(1)}%`,
            primaryNumeric: a.fundamental.dividendYield12m,
            secondaryMetricLabel: 'P/L · P/VP',
            secondaryMetricValue: `${a.fundamental.peRatio.toFixed(1)} · ${a.fundamental.pvp.toFixed(2)}`,
            riskOrTag: a.nextDividendExDate ? `Ex ${a.nextDividendExDate}` : 'Sem data prevista',
            tone: 'positive',
            targetRoute: `/dividendos`,
            isDemonstrative: true,
          }));
      case 'fundamentalista':
      default:
        return [...DEMO_B3_UNIVERSE]
          .filter((a) => a.fundamental.roePercent > 0)
          .sort((a, b) => b.fundamental.roePercent - a.fundamental.roePercent)
          .map((a, i) => ({
            rank: i + 1,
            symbol: a.ticker,
            underlyingTicker: a.ticker,
            subtitle: `${a.companyName} · Margem ${a.fundamental.netMarginPercent.toFixed(1)}%`,
            primaryMetricLabel: 'ROE',
            primaryMetricValue: `${a.fundamental.roePercent.toFixed(1)}%`,
            primaryNumeric: a.fundamental.roePercent,
            secondaryMetricLabel: 'P/L · DY',
            secondaryMetricValue: `${a.fundamental.peRatio.toFixed(1)}x · ${a.fundamental.dividendYield12m.toFixed(1)}%`,
            riskOrTag: `P/VP ${a.fundamental.pvp.toFixed(2)}`,
            tone: 'info',
            targetRoute: `/ativos/${a.ticker}`,
            isDemonstrative: true,
          }));
    }
  }, [activeCategory]);

  const toggleCompare = (symbol: string) => {
    setCompareSymbols((prev) => {
      if (prev.includes(symbol)) return prev.filter((s) => s !== symbol);
      if (prev.length >= 3) return [...prev.slice(1), symbol];
      return [...prev, symbol];
    });
  };

  const comparedItems = entries.filter((e) => compareSymbols.includes(e.symbol));

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Rankings quantitativos, de liquidez, opções mais negociadas, proventos e múltiplos fundamentalistas" />

      {/* Category Tabs */}
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Dimensões de Ranking B3
            </h2>
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            Marque até 3 itens para comparar lado a lado
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {RANKING_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveCategory(tab.id);
                setCompareSymbols([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                activeCategory === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100/80 dark:bg-[#0B1120] border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Side-by-side comparison tray */}
      {comparedItems.length >= 2 && (
        <section className="rounded-xl border border-blue-300 dark:border-blue-500/35 module-glass p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Scale className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Comparação Lado a Lado ({comparedItems.length} selecionados)</span>
            </div>
            <button
              type="button"
              onClick={() => setCompareSymbols([])}
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Limpar comparação
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {comparedItems.map((item) => (
              <div
                key={item.symbol}
                className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/80 p-3.5 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between font-mono font-semibold">
                  <span className="text-slate-900 dark:text-slate-100">
                    #{item.rank} · {item.symbol}
                  </span>
                  <span className="text-blue-600 dark:text-blue-400">{item.riskOrTag}</span>
                </div>
                <div className="text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</div>
                <div className="pt-1.5 border-t border-slate-200/80 dark:border-white/[0.06] flex justify-between font-mono tabular-nums">
                  <span className="text-slate-500">{item.primaryMetricLabel}</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {item.primaryMetricValue}
                  </span>
                </div>
                <div className="flex justify-between font-mono tabular-nums">
                  <span className="text-slate-500">{item.secondaryMetricLabel}</span>
                  <span className="text-slate-800 dark:text-slate-200">{item.secondaryMetricValue}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Ranked Table */}
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-white/[0.08] text-[11px] font-medium text-slate-500 dark:text-slate-400 bg-slate-50/75 dark:bg-[#0D1322]/75">
                <th className="py-3 px-3 w-12 text-center">Comp.</th>
                <th className="py-3 px-3 w-12">#</th>
                <th className="py-3 px-4">Código / Descrição</th>
                <th className="py-3 px-4 text-right">{entries[0]?.primaryMetricLabel ?? 'Principal'}</th>
                <th className="py-3 px-4 text-right">{entries[0]?.secondaryMetricLabel ?? 'Secundário'}</th>
                <th className="py-3 px-4 text-right">Classificação</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-white/[0.05] text-xs">
              {entries.map((entry) => {
                const isComp = compareSymbols.includes(entry.symbol);
                const toneClass =
                  entry.tone === 'positive'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : entry.tone === 'negative'
                    ? 'text-rose-600 dark:text-rose-400'
                    : entry.tone === 'warning'
                    ? 'text-amber-600 dark:text-amber-400'
                    : entry.tone === 'info'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-slate-800 dark:text-slate-200';
                return (
                  <tr key={`${entry.symbol}-${entry.rank}`} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.03] transition-colors">
                    <td className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => toggleCompare(entry.symbol)}
                        aria-label={`Comparar ${entry.symbol}`}
                        className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                      >
                        {isComp ? (
                          <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-slate-500">
                      {String(entry.rank).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {entry.symbol}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">{entry.subtitle}</div>
                    </td>
                    <td className={`py-3 px-4 text-right font-mono tabular-nums font-semibold ${toneClass}`}>
                      {entry.primaryMetricValue}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {entry.secondaryMetricValue}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-600 dark:text-slate-300">
                      {entry.riskOrTag}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => navigate(entry.targetRoute)}
                        className="rounded-md bg-blue-50 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/30 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-600/30 cursor-pointer"
                      >
                        Abrir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
