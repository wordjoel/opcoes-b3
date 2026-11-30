import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Bot, Cpu, Server, Sparkles } from 'lucide-react';
import { fetchJarbasAgentsSnapshot } from '../../services/jarbasService';
import { JarbasAgentInfo } from '../../types/jarbas';
import { DataStateView } from '../common/DataStateView';
import { MetricCard } from '../common/MetricCard';
import { SyncStatusBar } from '../common/SyncStatusBar';

export const AgentsPage: React.FC = () => {
  const [agents, setAgents] = useState<JarbasAgentInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncMeta, setSyncMeta] = useState({
    sourceLabel: 'Estado Honesto Local',
    isDemonstrative: true,
    fetchedAt: '',
  });

  const loadAgents = async () => {
    setIsLoading(true);
    setError(null);
    const res = await fetchJarbasAgentsSnapshot();
    if (res.error || !res.data) {
      setError(res.error?.message ?? 'Erro ao consultar arquitetura de agentes.');
    } else {
      setAgents(res.data);
      setSyncMeta({
        sourceLabel: res.sourceLabel,
        isDemonstrative: res.isDemonstrative,
        fetchedAt: res.fetchedAt,
      });
    }
    setIsLoading(false);
  };

  useEffect(() => {
    loadAgents();
  }, []);

  const runningCount = agents.filter((a) => a.executionState === 'executando').length;

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-amber-300 dark:border-amber-500/30 bg-amber-50/90 dark:bg-amber-500/[0.08] backdrop-blur-md px-4 py-3 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Transparência de Execução de Agentes:</strong> O frontend não simula agentes em execução nem fabrica resultados analíticos quando o backend está desconectado. Todos os agentes listados abaixo permanecem em estado real <em>Aguardando Backend</em> até a integração das rotas no servidor FastAPI.
        </p>
      </div>

      <SyncStatusBar
        sourceLabel={syncMeta.sourceLabel}
        isDemonstrative={syncMeta.isDemonstrative}
        lastSyncedAt={syncMeta.fetchedAt}
        isRefreshing={isLoading}
        onRefresh={loadAgents}
      />

      <DataStateView isLoading={isLoading} error={error} isEmpty={agents.length === 0} onRetry={loadAgents}>
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MetricCard
              label="Agentes Especializados Mapeados"
              value={String(agents.length)}
              delta="Arquitetura Multi-Agente"
              deltaTone="info"
              subtext="Scanner, Volatilidade, Estratégia, Dividendos, Risco, Fundamental"
            />
            <MetricCard
              label="Agentes em Execução Real"
              value={String(runningCount)}
              delta="Aguardando Backend FastAPI"
              deltaTone="warning"
              subtext="Sem simulação artificial de processamento"
            />
            <MetricCard
              label="Canal de Orquestração"
              value="/jarbas"
              delta="Pronto para prompts"
              deltaTone="neutral"
              subtext="Envie contexto direto do Rastreador"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agents.map((ag) => (
              <article
                key={ag.id}
                className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass module-card-fx p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-600/15 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                        <Cpu className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {ag.name}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{ag.specialty}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
                      {ag.executionState === 'aguardando_backend' ? 'Aguardando Backend' : ag.executionState}
                    </span>
                  </div>

                  <dl className="space-y-2 text-xs pt-2 border-t border-slate-200/80 dark:border-white/[0.06]">
                    <div>
                      <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Tarefa Atual
                      </dt>
                      <dd className="text-slate-800 dark:text-slate-200 mt-0.5">{ag.currentTask}</dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Último Resultado / Status
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-300 mt-0.5">{ag.lastResult}</dd>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <div>
                        <dt className="text-[11px] text-slate-500">Confiança</dt>
                        <dd className="font-mono text-slate-800 dark:text-slate-200">
                          {ag.confidenceScore !== null ? `${ag.confidenceScore}%` : 'N/D (Sem API)'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">Qualidade dos Dados</dt>
                        <dd className="text-slate-800 dark:text-slate-200">{ag.dataQualityLabel}</dd>
                      </div>
                    </div>
                    <div className="rounded-lg bg-slate-50/85 dark:bg-[#0B1120] border border-slate-200/80 dark:border-white/[0.06] p-2.5 text-[11px] text-slate-600 dark:text-slate-400">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        Limitações / Dependência:{' '}
                      </span>
                      {ag.limitationsOrErrors}
                    </div>
                  </dl>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 dark:border-white/[0.06] text-xs">
                  <Link
                    to="/jarbas"
                    className="inline-flex items-center gap-1.5 font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
                  >
                    <Bot className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Acionar via Jarbas IA</span>
                  </Link>
                  <Link
                    to="/configuracoes"
                    className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
                  >
                    <Server className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Configurar API</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="text-xs space-y-1">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Fluxo de Orquestração Preparado
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  Selecione múltiplos tickers no Rastreador de Ativos ou abra uma consulta direta no Jarbas IA para enviar o payload estruturado ao orquestrador FastAPI.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                to="/rastreador"
                className="rounded-lg border border-slate-200 dark:border-white/[0.1] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/[0.05]"
              >
                Abrir Rastreador
              </Link>
              <Link
                to="/jarbas"
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Ir para Jarbas IA
              </Link>
            </div>
          </section>
        </div>
      </DataStateView>
    </div>
  );
};
