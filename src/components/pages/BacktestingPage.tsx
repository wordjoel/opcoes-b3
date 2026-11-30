import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Database, Play, AlertCircle } from 'lucide-react';
import { DEMO_ASSETS, DEMO_STRATEGIES_CATALOG } from '../../data/demoMarketData';
import { executeHistoricalBacktest } from '../../services/backtestService';
import { BacktestConfig, BacktestResult } from '../../types/backtest';
import { formatBRL, formatDateBR } from '../../utils/formatters';

export const BacktestingPage: React.FC = () => {
  const [config, setConfig] = useState<BacktestConfig>({
    ticker: 'PETR4',
    strategyId: 'bull-call-spread',
    startDate: '2025-01-01',
    endDate: '2026-11-27',
    initialCapital: 50000,
    targetDelta: 0.4,
    daysToExpirationEntry: 30,
    stopLossPercent: 50,
    takeProfitPercent: 100,
  });

  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<BacktestResult | null>(null);
  const [backendNotice, setBackendNotice] = useState<string | null>(null);

  const handleRunBacktest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsRunning(true);
    setBackendNotice(null);
    const res = await executeHistoricalBacktest(config);
    if (res.error) {
      setBackendNotice(res.error.message);
      setResult(null);
    } else if (res.data) {
      setResult(res.data);
    }
    setIsRunning(false);
  };

  const selectedStrategy = DEMO_STRATEGIES_CATALOG.find((s) => s.id === config.strategyId);

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-blue-200/80 dark:border-blue-500/25 bg-blue-50/85 dark:bg-blue-500/[0.08] backdrop-blur-md px-4 py-3 text-xs text-blue-900 dark:text-blue-200/90 flex items-start gap-2.5">
        <Database className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-blue-950 dark:text-blue-200">Integridade Histórica B3:</strong> Este módulo não fabrica taxas de acerto, retornos acumulados ou drawdowns fictícios. Os cálculos dependem exclusivamente da série histórica oficial da B3 armazenada no backend (FastAPI + banco Turso) quando integrado via Kilo Code.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleRunBacktest}
          className="xl:col-span-5 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 space-y-4"
        >
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Parâmetros do Teste Histórico
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Defina ativo, estrutura, janela temporal e regras de saída.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="bt-ticker" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Ativo B3
              </label>
              <select
                id="bt-ticker"
                value={config.ticker}
                onChange={(e) => setConfig({ ...config, ticker: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                {DEMO_ASSETS.map((a) => (
                  <option key={a.ticker} value={a.ticker}>
                    {a.ticker} — {a.companyName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bt-strategy" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Estratégia
              </label>
              <select
                id="bt-strategy"
                value={config.strategyId}
                onChange={(e) => setConfig({ ...config, strategyId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
              >
                {DEMO_STRATEGIES_CATALOG.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bt-start" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Data Inicial
              </label>
              <input
                id="bt-start"
                type="date"
                value={config.startDate}
                onChange={(e) => setConfig({ ...config, startDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="bt-end" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Data Final
              </label>
              <input
                id="bt-end"
                type="date"
                value={config.endDate}
                onChange={(e) => setConfig({ ...config, endDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="bt-capital" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Capital Hipotético (R$)
              </label>
              <input
                id="bt-capital"
                type="number"
                min={1000}
                step={1000}
                value={config.initialCapital}
                onChange={(e) => setConfig({ ...config, initialCapital: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="bt-dte" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                DTE de Entrada (dias)
              </label>
              <input
                id="bt-dte"
                type="number"
                min={7}
                max={90}
                value={config.daysToExpirationEntry}
                onChange={(e) =>
                  setConfig({ ...config, daysToExpirationEntry: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="bt-delta" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Delta Alvo (|Δ|)
              </label>
              <input
                id="bt-delta"
                type="number"
                min={0.1}
                max={0.85}
                step={0.05}
                value={config.targetDelta}
                onChange={(e) => setConfig({ ...config, targetDelta: Number(e.target.value) })}
                className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100 font-mono"
              />
            </div>

            <div>
              <label htmlFor="bt-stop" className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                Stop / Alvo (%)
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  id="bt-stop"
                  type="number"
                  min={10}
                  max={100}
                  value={config.stopLossPercent}
                  onChange={(e) => setConfig({ ...config, stopLossPercent: Number(e.target.value) })}
                  title="Stop Loss %"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs text-rose-600 dark:text-rose-300 font-mono"
                />
                <input
                  type="number"
                  min={10}
                  max={500}
                  value={config.takeProfitPercent}
                  onChange={(e) => setConfig({ ...config, takeProfitPercent: Number(e.target.value) })}
                  title="Take Profit %"
                  aria-label="Take Profit percentual"
                  className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-2.5 py-2 text-xs text-emerald-600 dark:text-emerald-300 font-mono"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isRunning}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isRunning ? 'Consultando motor histórico...' : 'Executar Backtesting Histórico'}</span>
          </button>
        </form>

        <section className="xl:col-span-7 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Resultados e Comparação de Estratégias
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {config.ticker} · {selectedStrategy?.name} · {formatDateBR(config.startDate)} até{' '}
                {formatDateBR(config.endDate)}
              </p>
            </div>
            <Link
              to="/configuracoes"
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 whitespace-nowrap"
            >
              Configurar Backend FastAPI
            </Link>
          </div>

          {backendNotice && (
            <div className="rounded-lg border border-amber-300 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/[0.07] p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs space-y-1.5">
                <div className="font-semibold text-amber-950 dark:text-amber-200">
                  Execução pendente de conexão com o banco histórico Turso
                </div>
                <p className="text-amber-900 dark:text-amber-100/85 leading-relaxed">{backendNotice}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Taxa de Acerto', val: result ? `${result.metrics.winRatePercent}%` : 'Aguardando backend' },
              { label: 'Retorno Acumulado', val: result ? `${result.metrics.cumulativeReturnPercent}%` : 'Aguardando backend' },
              { label: 'Drawdown Máximo', val: result ? `${result.metrics.maxDrawdownPercent}%` : 'Aguardando backend' },
              { label: 'Nº de Operações', val: result ? String(result.metrics.totalTrades) : 'Aguardando backend' },
              { label: 'Resultado Médio', val: result ? formatBRL(result.metrics.averageTradeResult) : 'Aguardando backend' },
              { label: 'Capital Configurado', val: formatBRL(config.initialCapital) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-3.5"
              >
                <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.label}</div>
                <div className="mt-1 text-xs sm:text-sm font-mono font-semibold text-slate-900 dark:text-slate-200">
                  {item.val}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Separação Estrita de Natureza Analítica
              </span>
              <span className="font-mono text-[11px] text-blue-600 dark:text-blue-400">
                Integridade Quantitativa
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
              <div className="rounded border border-slate-200 dark:border-white/[0.06] p-2.5">
                <div className="font-semibold text-emerald-600 dark:text-emerald-400">Histórico Real (Este Módulo)</div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                  Séries históricas B3 armazenadas no banco Turso via FastAPI. Zero fabricação local.
                </p>
              </div>
              <div className="rounded border border-slate-200 dark:border-white/[0.06] p-2.5">
                <div className="font-semibold text-blue-600 dark:text-blue-400">Simulação (Laboratório)</div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                  Curvas teóricas Black-Scholes-Merton por choque de preço, tempo e IV.
                </p>
              </div>
              <div className="rounded border border-slate-200 dark:border-white/[0.06] p-2.5">
                <div className="font-semibold text-amber-600 dark:text-amber-400">Projeção (Calculadoras)</div>
                <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                  Projeções compostas de patrimônio e dividendos sob premissas editáveis.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50 dark:bg-[#0B1120] p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                Contrato BacktestConfig preparado para o backend FastAPI
              </span>
              <span className="font-mono text-[11px] text-slate-500">TypeScript DTO</span>
            </div>
            <pre className="text-[11px] font-mono text-slate-800 dark:text-slate-300 overflow-x-auto leading-relaxed">
              {JSON.stringify(config, null, 2)}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
};

