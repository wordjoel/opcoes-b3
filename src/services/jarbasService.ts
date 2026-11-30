import { DEMO_JARBAS_AGENTS, DEMO_JARBAS_ANALYSIS_HISTORY } from '../data/demoExtendedData';
import { JARBAS_PROMPT_TEMPLATES } from '../data/demoMarketData';
import { ApiResponse } from '../types/api';
import {
  JarbasAgentInfo,
  JarbasAnalysisRecord,
  JarbasAttachmentContext,
  JarbasIntent,
  JarbasMessage,
  JarbasPromptTemplate,
} from '../types/jarbas';
import { getApiClientConfig } from './apiClient';

export function getJarbasPromptTemplates(): JarbasPromptTemplate[] {
  return JARBAS_PROMPT_TEMPLATES;
}

export async function fetchJarbasAgentsSnapshot(): Promise<ApiResponse<JarbasAgentInfo[]>> {
  const cfg = getApiClientConfig();
  return {
    data: DEMO_JARBAS_AGENTS,
    error: null,
    isDemonstrative: true,
    sourceLabel:
      cfg.mode === 'api' && cfg.baseUrl
        ? 'Aguardando rota de orquestração /agentes no FastAPI'
        : 'Estado Honesto Local (Sem Execução Simulada)',
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchJarbasAnalysisHistory(): Promise<ApiResponse<JarbasAnalysisRecord[]>> {
  const cfg = getApiClientConfig();
  return {
    data: DEMO_JARBAS_ANALYSIS_HISTORY,
    error: null,
    isDemonstrative: true,
    sourceLabel:
      cfg.mode === 'api' && cfg.baseUrl
        ? 'Aguardando rota de histórico /jarbas/historico'
        : 'Estrutura Demonstrativa Local',
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Envia consulta estruturada ao módulo Jarbas Inteligência.
 * REGRA OBRIGATÓRIA: Não simular respostas de IA como se fossem análises reais
 * e não simular agentes executando quando o backend não estiver conectado.
 */
export async function submitJarbasQuery(
  prompt: string,
  intent: JarbasIntent,
  context?: JarbasAttachmentContext
): Promise<JarbasMessage> {
  const cfg = getApiClientConfig();
  const tickersText = context?.selectedTickers?.length
    ? context.selectedTickers.join(', ')
    : context?.ticker;
  const contextText = tickersText ? ` (Ativos em contexto: ${tickersText})` : '';

  return {
    id: `jarbas-sys-${Date.now()}`,
    role: 'system_notice',
    intent,
    context,
    timestamp: new Date().toISOString(),
    requiresBackendIntegration: true,
    dataQualityLabel: 'Aguardando Backend',
    justifications: [
      'Intenção e contexto preservados em contrato tipado para o orquestrador FastAPI.',
      'Nenhuma análise ou recomendação artificial foi gerada localmente por integridade analítica.',
    ],
    content:
      cfg.mode === 'api' && cfg.baseUrl
        ? `Consulta estruturada preparada para o agente Jarbas no backend (${cfg.baseUrl})${contextText}. O adaptador de rota será conectado na etapa de integração via Kilo Code.`
        : `Solicitação registrada na fila estruturada do Jarbas${contextText}: "${prompt}". Conecte o backend FastAPI para execução real pelos agentes.`,
  };
}
