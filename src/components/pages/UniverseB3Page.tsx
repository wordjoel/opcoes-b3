import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Globe2, Search } from 'lucide-react';
import { DEMO_B3_UNIVERSE } from '../../data/demoExtendedData';
import { formatBRL, formatCompactCurrency, formatDateBR, formatPercent } from '../../utils/formatters';
import { DemoDataBanner } from '../common/DemoDataBanner';
import { MetricCard } from '../common/MetricCard';

export const UniverseB3Page: React.FC = () => {
  const navigate = useNavigate();
  const [sectorFilter, setSectorFilter] = useState<string>('ALL');
  const [query, setQuery] = useState('');

  const sectors = useMemo(() => {
    const map = new Map<string, number>();
    DEMO_B3_UNIVERSE.forEach((a) => map.set(a.sector, (map.get(a.sector) ?? 0) + 1));
    return Array.from(map.entries());
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toUpperCase();
    return DEMO_B3_UNIVERSE.filter((a) => {
      if (sectorFilter !== 'ALL' && a.sector !== sectorFilter) return false;
      if (q && !a.ticker.includes(q) && !a.companyName.toUpperCase().includes(q)) return false;
      return true;
    });
  }, [sectorFilter, query]);

  const withOptionsCount = DEMO_B3_UNIVERSE.filter((a) => a.hasOptions).length;
  const totalSeries = DEMO_B3_UNIVERSE.reduce((acc, a) => acc + a.optionsCount, 0);

  return (
    <div className="space-y-6">
      <DemoDataBanner scopeLabel="Mapa estrutural do Universo B3 (ações, ETFs, múltiplos fundamentalistas e elegibilidade para opções)" />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard
          label="Ativos no Universo Demonstrativo"
          value={String(DEMO_B3_UNIVERSE.length)}
          delta={`${sectors.length} setores B3`}
          deltaTone="info"
          subtext="Base ampliada via backend Turso"
        />
        <MetricCard
          label="Com Cadeia de Opções Líquida"
          value={String(withOptionsCount)}
          delta={`${totalSeries} séries mapeadas`}
          deltaTone="positive"
          subtext="Calls e Puts monitoradas"
        />
        <MetricCard
          label="Maior Dividend Yield (12m)"
          value="14,8%"
          delta="PETR4 · TAEE11 10,6%"
          deltaTone="positive"
          subtext="Proventos demonstrativos"
          onClick={() => navigate('/dividendos')}
        />
        <MetricCard
          label="Maior IV Rank Atual"
          value="76"
          delta="RENT3 · PRIO3 71"
          deltaTone="warning"
          subtext="Prêmio relativo elevado"
          onClick={() => navigate('/rankings')}
        />
      </div>

      {/* Sector Chips + Search */}
      <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe2 className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Cobertura Setorial B3
            </h2>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar ticker no universo..."
              className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] pl-8 pr-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSectorFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              sectorFilter === 'ALL'
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100/80 dark:bg-[#0B1120] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Todos ({DEMO_B3_UNIVERSE.length})
          </button>
          {sectors.map(([sec, count]) => (
            <button
              key={sec}
              type="button"
              onClick={() => setSectorFilter(sec)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                sectorFilter === sec
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100/80 dark:bg-[#0B1120] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {sec} ({count})
            </button>
          ))}
        </div>
      </section>

      {/* Cards Grid of B3 Assets */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((asset) => (
          <article
            key={asset.ticker}
            className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-mono text-base font-bold text-slate-900 dark:text-slate-100">
                      {asset.ticker}
                    </h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      · {asset.segment}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {asset.companyName}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">{asset.sector}</div>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {formatBRL(asset.spotPrice)}
                  </div>
                  <div
                    className={`text-xs font-medium ${
                      asset.changePercent >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatPercent(asset.changePercent)}
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.06] text-xs font-mono tabular-nums">
                <div>
                  <dt className="text-[10px] font-sans text-slate-500">Valor Mercado</dt>
                  <dd className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {formatCompactCurrency(asset.fundamental.marketCapBrl)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-sans text-slate-500">P/L · P/VP</dt>
                  <dd className="text-slate-800 dark:text-slate-200 mt-0.5">
                    {asset.fundamental.peRatio.toFixed(1)} · {asset.fundamental.pvp.toFixed(2)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-sans text-slate-500">DY 12m · ROE</dt>
                  <dd className="text-emerald-600 dark:text-emerald-400 mt-0.5">
                    {asset.fundamental.dividendYield12m.toFixed(1)}% · {asset.fundamental.roePercent.toFixed(0)}%
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-sans text-slate-500">IV / Rank</dt>
                  <dd className="text-blue-600 dark:text-blue-300 mt-0.5">
                    {asset.ivCurrent.toFixed(1)}% ({asset.ivRank})
                  </dd>
                </div>
                <div>
                  <dt className="text-[10px] font-sans text-slate-500">Liquidez</dt>
                  <dd className="text-slate-800 dark:text-slate-200 mt-0.5">{asset.liquidityScore}/100</dd>
                </div>
                <div>
                  <dt className="text-[10px] font-sans text-slate-500">Próx. Data-Ex</dt>
                  <dd className="text-slate-700 dark:text-slate-300 mt-0.5">
                    {asset.nextDividendExDate ? formatDateBR(asset.nextDividendExDate) : '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-white/[0.06] text-xs">
              <span className="text-slate-500 dark:text-slate-400">
                {asset.hasOptions ? `${asset.optionsCount} séries de opções` : 'Sem opções líquidas'}
              </span>
              <button
                type="button"
                onClick={() => navigate(`/ativos/${asset.ticker}`)}
                className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-500 cursor-pointer"
              >
                <span>Abrir Ficha</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
