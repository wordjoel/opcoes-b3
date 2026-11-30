export type JarbasIntent =
  | 'oportunidades'
  | 'estrategia'
  | 'indicadores'
  | 'riscos'
  | 'comparacao'
  | 'relatorio'
  | 'ativo'
  | 'dividendos'
  | 'geral';

export interface JarbasAttachmentContext {
  ticker?: string;
  strategyId?: string;
  opportunityId?: string;
  selectedTickers?: string[];
}

export interface JarbasMessage {
  id: string;
  role: 'user' | 'assistant' | 'system_notice';
  content: string;
  intent?: JarbasIntent;
  context?: JarbasAttachmentContext;
  timestamp: string;
  requiresBackendIntegration?: boolean;
  suggestedEndpoint?: string;
  confidenceScore?: number;
  dataQualityLabel?: 'Aguardando Backend' | 'Referência Demonstrativa' | 'Verificado API';
  justifications?: string[];
}

export interface JarbasPromptTemplate {
  id: string;
  label: string;
  intent: JarbasIntent;
  prompt: string;
  description: string;
}

export type JarbasAgentExecutionState =
  | 'aguardando_backend'
  | 'ocioso'
  | 'executando'
  | 'concluido'
  | 'erro';

export interface JarbasAgentInfo {
  id: string;
  name: string;
  specialty: string;
  executionState: JarbasAgentExecutionState;
  currentTask: string;
  lastResult: string;
  confidenceScore: number | null;
  dataQualityLabel: string;
  limitationsOrErrors: string;
  lastUpdatedAt: string | null;
  requiresBackend: boolean;
}

export interface JarbasAnalysisRecord {
  id: string;
  ticker: string;
  intent: JarbasIntent;
  agentName: string;
  summary: string;
  justifications: string[];
  confidenceScore: number | null;
  dataQualityLabel: string;
  timestamp: string;
  isBackendVerified: boolean;
}
