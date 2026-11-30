import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bell, Bot, Cpu, History, Info, Send, Sparkles } from 'lucide-react';
import { DEMO_DIVIDEND_RADAR } from '../../data/demoExtendedData';
import { DEMO_ASSETS, DEMO_NOTIFICATIONS } from '../../data/demoMarketData';
import {
  fetchJarbasAgentsSnapshot,
  fetchJarbasAnalysisHistory,
  getJarbasPromptTemplates,
  submitJarbasQuery,
} from '../../services/jarbasService';
import {
  JarbasAgentInfo,
  JarbasAnalysisRecord,
  JarbasIntent,
  JarbasMessage,
} from '../../types/jarbas';
import { formatDateTimeBR } from '../../utils/formatters';

const INTENT_OPTIONS: Array<{ value: JarbasIntent; label: string }> = [
  { value: 'oportunidades', label: 'Consultar oportunidades' },
  { value: 'estrategia', label: 'Analisar estratégias' },
  { value: 'indicadores', label: 'Interpretar indicadores' },
  { value: 'riscos', label: 'Avaliar riscos' },
  { value: 'comparacao', label: 'Comparar alternativas' },
  { value: 'dividendos', label: 'Impacto de dividendos' },
  { value: 'relatorio', label: 'Solicitar relatórios' },
  { value: 'ativo', label: 'Consultar ativos' },
];

type JarbasTab = 'chat' | 'history' | 'agents_alerts';

export const JarbasPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTickersParam = searchParams.get('tickers') ?? '';
  const initialTickersList = initialTickersParam
    .split(',')
    .map((t) => t.trim().toUpperCase())
    .filter(Boolean);

  const templates = getJarbasPromptTemplates();
  const [activeTab, setActiveTab] = useState<JarbasTab>('chat');
  const [selectedIntent, setSelectedIntent] = useState<JarbasIntent>('oportunidades');
  const [contextTicker, setContextTicker] = useState<string>(initialTickersList[0] ?? 'PETR4');
  const [selectedTickers, setSelectedTickers] = useState<string[]>(initialTickersList);
  const [inputText, setInputText] = useState<string>(
    initialTickersList.length > 1
      ? `Comparar oportunidades e risco de opções para ${initialTickersList.join(', ')}`
      : ''
  );
  const [isSending, setIsSending] = useState(false);

  const [historyRecords, setHistoryRecords] = useState<JarbasAnalysisRecord[]>([]);
  const [agents, setAgents] = useState<JarbasAgentInfo[]>([]);

  const [messages, setMessages] = useState<JarbasMessage[]>([
    {
      id: 'jarbas-welcome',
      role: 'assistant',
      intent: 'geral',
      timestamp: new Date().toISOString(),
      requiresBackendIntegration: true,
      dataQualityLabel: 'Aguardando Backend',
      justifications: [
        'Canal estruturado para orquestração de múltiplos agentes no backend FastAPI.',
        'Nenhuma resposta artificial de IA é simulada quando a API está desconectada.',
      ],
      content:
        'Olá. Esta é a área operacional do Jarbas IA. A interface está estruturada para consultas sobre oportunidades, estratégias, indicadores, dividendos, riscos, ativos e relatórios assim que os agentes do backend FastAPI forem conectados via Kilo Code.',
    },
  ]);

  useEffect(() => {
    fetchJarbasAnalysisHistory().then((res) => {
      if (res.data) setHistoryRecords(res.data);
    });
    fetchJarbasAgentsSnapshot().then((res) => {
      if (res.data) setAgents(res.data);
    });
  }, []);

  const handleSend = async (promptText: string, intent = selectedIntent) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    const ctx =
      selectedTickers.length > 0
        ? { ticker: selectedTickers[0], selectedTickers }
        : contextTicker
        ? { ticker: contextTicker }
        : undefined;

    const userMsg: JarbasMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: trimmed,
      intent,
      context: ctx,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsSending(true);

    const responseMsg = await submitJarbasQuery(trimmed, intent, ctx);
    setMessages((prev) => [...prev, responseMsg]);
    setIsSending(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-blue-200/80 dark:border-blue-500/25 bg-blue-50/85 dark:bg-blue-500/[0.08] backdrop-blur-md px-4 py-3 text-xs text-blue-900 dark:text-blue-200/90 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong className="text-blue-950 dark:text-blue-200">Orquestrador Jarbas IA:</strong> O frontend não fabrica recomendações financeiras ou análises de IA artificialmente. As solicitações validam o contrato de intenção, justificativas e indicadores de qualidade dos dados para o backend FastAPI.
        </p>
      </div>

      {selectedTickers.length > 0 && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/80 dark:bg-emerald-500/[0.08] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="text-emerald-950 dark:text-emerald-200">
            Ativos recebidos do Rastreador para análise:{' '}
            <strong className="font-mono">{selectedTickers.join(', ')}</strong>
          </div>
          <button
            type="button"
            onClick={() => setSelectedTickers([])}
            className="text-xs font-medium text-emerald-800 dark:text-emerald-300 hover:underline cursor-pointer"
          >
            Limpar seleção múltipla
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass">
          {[
            { id: 'chat' as const, label: 'Conversa IA', icon: Bot },
            { id: 'history' as const, label: `Histórico & Justificativas (${historyRecords.length})`, icon: History },
            { id: 'agents_alerts' as const, label: `Agentes (${agents.length}) & Radar`, icon: Cpu },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  activeTab === t.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        <Link
          to="/agentes"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500"
        >
          <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Painel Dedicado de Agentes</span>
        </Link>
      </div>

      {activeTab === 'chat' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <aside className="xl:col-span-4 space-y-4">
            <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Contexto da Consulta
                </h2>
              </div>

              <div className="space-y-3">
                <div>
                  <label htmlFor="jarbas-intent" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Intenção Analítica
                  </label>
                  <select
                    id="jarbas-intent"
                    value={selectedIntent}
                    onChange={(e) => setSelectedIntent(e.target.value as JarbasIntent)}
                    className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {INTENT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="jarbas-ticker" className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Ativo em Foco (Opcional)
                  </label>
                  <select
                    id="jarbas-ticker"
                    value={contextTicker}
                    onChange={(e) => {
                      setContextTicker(e.target.value);
                      if (e.target.value) setSelectedTickers([e.target.value]);
                    }}
                    className="w-full rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#0B1120] px-3 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="">Carteira Geral / Mercado</option>
                    {DEMO_ASSETS.map((a) => (
                      <option key={a.ticker} value={a.ticker}>
                        {a.ticker} — {a.companyName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Roteiros Rápidos</h2>
              </div>

              <div className="space-y-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => {
                      setSelectedIntent(tpl.intent);
                      handleSend(tpl.prompt, tpl.intent);
                    }}
                    className="w-full text-left rounded-lg border border-slate-200/85 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120]/75 p-3 hover:border-blue-400 dark:hover:border-blue-500/40 module-card-fx cursor-pointer"
                  >
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-200">{tpl.label}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {tpl.description}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          </aside>

          <section className="xl:col-span-8 rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass flex flex-col h-[600px]">
            <div className="px-5 py-4 border-b border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Histórico de Conversa — Jarbas IA
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Canal preparado para agentes FastAPI · Justificativas e qualidade de dados
                </p>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {messages.length} mensagens
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl px-4 py-3 text-xs leading-relaxed space-y-2 ${
                        isUser
                          ? 'bg-blue-50 dark:bg-blue-600/20 border border-blue-200 dark:border-blue-500/35 text-slate-900 dark:text-slate-100'
                          : msg.role === 'system_notice'
                          ? 'bg-amber-50 dark:bg-amber-500/[0.07] border border-amber-300 dark:border-amber-500/25 text-amber-950 dark:text-amber-100'
                          : 'bg-slate-50 dark:bg-[#0B1120] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          {isUser ? 'Operador' : 'Jarbas (Orquestrador)'}
                        </span>
                        {msg.intent && <span>· {msg.intent}</span>}
                        {msg.context?.selectedTickers?.length ? (
                          <span>· {msg.context.selectedTickers.join(', ')}</span>
                        ) : (
                          msg.context?.ticker && <span>· {msg.context.ticker}</span>
                        )}
                        {msg.dataQualityLabel && (
                          <span className="text-amber-600 dark:text-amber-400">
                            · {msg.dataQualityLabel}
                          </span>
                        )}
                      </div>
                      <p>{msg.content}</p>
                      {msg.justifications && msg.justifications.length > 0 && (
                        <ul className="pt-1.5 border-t border-slate-200/70 dark:border-white/[0.08] list-disc list-inside text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                          {msg.justifications.map((j, idx) => (
                            <li key={idx}>{j}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 font-mono">
                      {formatDateTimeBR(msg.timestamp)}
                    </span>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(inputText);
              }}
              className="p-4 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center gap-3 bg-slate-50/75 dark:bg-[#0D1322]/75 rounded-b-xl"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Descreva a análise, ativo ou estratégia que deseja consultar..."
                aria-label="Mensagem para o Jarbas"
                className="flex-1 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0A0E17] px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!inputText.trim() || isSending}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition-colors shrink-0 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Enviar</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {activeTab === 'history' && (
        <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Histórico de Análises, Justificativas e Qualidade dos Dados
            </h2>
            <span className="text-xs text-slate-500">Modelo preparado para registros do FastAPI</span>
          </div>
          <div className="space-y-3">
            {historyRecords.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#0B1120] p-4 space-y-2 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                      {rec.ticker}
                    </span>
                    <span className="text-slate-500">· {rec.agentName}</span>
                    <span className="text-blue-600 dark:text-blue-400 font-mono">· {rec.intent}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px]">
                    <span className="text-slate-500">
                      Confiança: {rec.confidenceScore !== null ? `${rec.confidenceScore}%` : 'N/D'}
                    </span>
                    <span className="text-amber-600 dark:text-amber-400">{rec.dataQualityLabel}</span>
                  </div>
                </div>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{rec.summary}</p>
                <ul className="list-disc list-inside text-[11px] text-slate-600 dark:text-slate-400 space-y-1 pt-1">
                  {rec.justifications.map((j, i) => (
                    <li key={i}>{j}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeTab === 'agents_alerts' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Agentes Orquestrados pelo Jarbas
                </h2>
              </div>
              <Link to="/agentes" className="text-xs font-medium text-blue-600 dark:text-blue-400">
                Ver detalhes
              </Link>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-white/[0.06] text-xs">
              {agents.map((ag) => (
                <div key={ag.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{ag.name}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{ag.specialty}</div>
                  </div>
                  <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 shrink-0">
                    Aguardando Backend
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200/85 dark:border-white/[0.09] module-glass p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Radar de Alertas e Oportunidades (Demonstrativo)
              </h2>
            </div>
            <div className="space-y-2.5 text-xs">
              {DEMO_DIVIDEND_RADAR.map((rad) => (
                <div
                  key={rad.id}
                  className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3"
                >
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{rad.ticker}</span>
                    <span className="text-amber-600 dark:text-amber-400">Impacto {rad.severity}</span>
                  </div>
                  <div className="font-medium text-slate-800 dark:text-slate-200 mt-1">{rad.title}</div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{rad.description}</p>
                </div>
              ))}
              {DEMO_NOTIFICATIONS.slice(0, 2).map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg border border-slate-200 dark:border-white/[0.06] bg-slate-50/80 dark:bg-[#0B1120] p-3"
                >
                  <div className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                    {n.ticker} · {n.title}
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

