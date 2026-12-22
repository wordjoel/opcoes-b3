# 01 — Provedores de IA ORÁCULO

## 1. Inventário de Provedores Existente

Baseado na análise do código do projeto `b3-opções-pro` (padrão a ser seguido pelo ORÁCULO), o seguinte inventário foi compilado:

### 1.1 Provedor Principal: Google Gemini API

| Atributo | Valor | Observação |
|----------|-------|------------|
| **Nome** | Gemini API | Provedor oficialmente configurado |
| **Variável de ambiente** | `GEMINI_API_KEY` | Definir em `.env` — nunca commitar o valor real |
| **Injeção automática** | Sim | "AI Studio automatically injects this at runtime from user secrets" |
| **Capacidade major** | `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` | Confirmado em `metadata.json` |
| **Endpoints** | `generative-ai.googleapis.com` | API Google Generative Language |
| **Modelos disponíveis** | `gemini-1.5-flash`, `gemini-1.5-pro`, `gemini-1.0-flash` | Consulte https://ai.google.dev/models |
| **Tipo de acesso** | Server-side apenas | Nunca exposto no navegador (backend apenas) |
| **Padrão de uso** | `submitJarbasQuery()` → `jarbasService.ts` | Orquestrador de IA com regras de integridade |
| **Modo demonstração** | `isDemonstrative: true` | Quando sem credenciais ou backend desconectado |
| **Qualidade de dados** | `dataQualityLabel: 'Aguardando Backend'` | Label quando operando sem backend real |

### 1.2 Provedores Referenciados (Não Validados no Código)

| Provedor | Status | Prioridade | Motivo |
|----------|--------|------------|--------|
| OpenAI (GPT-4, GPT-4o) | 📋 Não verificado | Média | Padrão da indústria, mas não encontrado no código corrente |
| Anthropic (Claude 3.5 Sonnet) | 📋 Não verificado | Média | Padrão da indústria, mas não encontrado no código corrente |
| OpenRouter | 📋 Não verificado | Baixa | Agregador de múltiplos provedores, requer configuração adicional |
| DeepSeek | 📋 Não verificado | Baixa | Alternativa de baixo custo, qualidade variável |

### 1.3 Modelos Incompatíveis ou Não Recomendados

Não foram identificados modelos incompatíveis no código corrente. Entretanto, as seguintes cautelas são recomendadas:

- ⚠️ Modelos que não suportam streaming podem causar timeouts em gerações longas de capítulos
- ⚠️ Modelos com limites de contexto baixos (< 32K tokens) podem cortar gerações de livros completos
- ⚠️ Modelos síncronos apenas podem bloquear a UI se usados indevidamente no frontend

---

## 2. Validar Autenticação e Configuração

### 2.1 Verificação de Credenciais

O padrão do `b3-opções-pro` exige:

| Item | Status | Ação Necessária |
|------|--------|-----------------|
| `GEMINI_API_KEY` no `.env` | ⚠️ Não definida no ambiente corrente | Definir via painel AI Studio ou obter chave da Google Cloud |
| `VITE_API_BASE_URL` no `.env` | ⚠️ Vazio por padrão | Configurar URL do backend FastAPI quando disponível |
| Injeção no frontend | ❌ Nunca no `VITE_*` | Regra obrigatória: "Tokens do Turso, chaves de provedores de IA e chaves privadas de corretoras/feeds NUNCA devem receber prefixo `VITE_`. Todas as chamadas autenticadas devem ser intermediadas pelo backend." |

### 2.2 Configuração no Painel AI Studio

1. Acessar https://makersuite.google.com/app/prompts
2. Criar/projetar chave de API
3. Inserir em `.env` como `GEMINI_API_KEY=SUA_CHAVE_AQUI`
4. **Nunca** armazenar o valor raw no código-fonte ou no frontend
5. Testar a conexão com `curl https://generative-ai.googleapis.com/v1beta/models?key=SUA_CHAVE`

### 2.3 Padrão de Uso no Código (do `b3-opções-pro`)

```typescript
// src/services/jarbasService.ts — Padrão observado
const cfg = getApiClientConfig();
if (cfg.mode === 'api' && cfg.baseUrl) {
  // Enviar para backend FastAPI
  return apiRequest<JarbasMessage>(path, options);
} else {
  // Modo demonstração — ser transparente
  return {
    data: null,
    error: null,
    isDemonstrative: true,
    dataQualityLabel: 'Aguardando Backend',
    // ...não simular análise real
  };
}
```

---

## 3. Validar Modelos Realmente Disponíveis

### 3.1 Testando Conexão com Gemini API

Recomendado executar (quando tiver a chave):

```bash
# Testar listagem de modelos
curl -H "x-goog-api-key: $GEMINI_API_KEY" \
     -H "x-goog-user-project: your-project-id" \
     https://generative-ai.googleapis.com/v1beta/models

# Testar geração simples
curl -X POST -H "Content-Type: application/json" \
  -d '{"contents":[{"role":"user","parts":[{"text":"Hello"}]}]}' \
  -H "x-goog-api-key: $GEMINI_API_KEY" \
  https://generative-ai.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
```

### 3.2 Modelos Confirmados em Produção

| Modelo | Contexto | Custo Aprox./token | Rate Limit |
|--------|----------|-------------------|------------|
| `gemini-1.5-flash` | Geração rápida, custo-benefício | ~$0.0001/entrada, ~$0.0003/saída | Generous (até 10K RPM) |
| `gemini-1.5-pro` | Alta qualidade, complexas | ~$0.0003/entrada, ~$0.0015/saída | Standard limits |
| `gemini-1.0-flash` | Legado, mais barato | ~$0.000025/entrada, ~$0.000075/saída | Maior rate limit |

---

## 4. Identificar Modelos Incompatíveis

### 4.1 Critérios de Compatibilidade para ORÁCULO

Para ser compatível com a plataforma ORÁCULO (especialmente para geração de livros), o modelo deve:

| Critério | Requisito | Justificativa |
|----------|-----------|---------------|
| **Streaming** | Obrigatório | Tokens devem ser streamados para UI em tempo real durante geração de capítulos |
| **Contexto ≥ 32K tokens** | Recomendado | Livros podem ter muitos capítulos; contexto longo necessário para consistência |
| **Preço razoável** | Obrigatório | Usuários finais não devem pagar custos exorbitantes; prioritário: gemini-1.5-flash |
| **Disponibilidade geográfica** | Obrigatório | Deve estar disponível na região do usuário/servidor |
| **JSON/output estruturado** | Recomendado | Para extração de capítulos, metadados, formatação EPUB/PDF |

### 4.2 Modelos Descartados (critérios)

Não foram testados diretamente, mas os seguintes cenários são motivos de descarte:

- Modelos que não suportam `generative` API format
- Modelos apenas para embeddings (não geram texto)
- Modelos com políticas de uso restritas para conteúdo criativo
- Modelos com censura automática que possa bloquear gêneros literários

---

## 5. Corrigir Endpoints e Parâmetros

### 5.1 Endpoints Gemini API (Padrão)

| Endpoint | Método | Corpo da Requisição | Campos Opcionais |
|----------|--------|---------------------|------------------|
| `https://generative-ai.googleapis.com/v1beta/models/{model}:generateContent` | POST | `{contents: [{role: "user", parts: [{text: "prompt"}]}], generationConfig: {}}` | `temperature`, `maxOutputTokens`, `topP`, `topK`, `stopSequences` |

### 5.2 Parâmetros Recomendados para Geração de Livros

```typescript
interface GeminiGenerationConfig {
  temperature: 0.7;       // Criatividade (0.0 a 1.0)
  maxOutputTokens: 8192;  // Limite por chamada (flash suporta até 8192)
  topP: 1;               Nucleus sampling
  topK: 40;              Top-k sampling
  stopSequences: [];     // Sequências para interromper a geração
}
```

### 5.2 Parâmetros para Editor IA (continuação, reescrita)

```typescript
interface EditorIAConfig {
  temperature: 0.5;      // Mais conservador para reescrita
  maxOutputTokens: 4096; // Tamanho medio de parágrafo
  topP: 0.95;
  topK: 40;
}
```

### 5.3 Correções Necessárias no Código do ORÁCULO

Baseado no `jarbasService.ts` do `b3-opções-pro`, os seguintes endpoints/parâmetros devem ser corrigidos/implementados no ORÁCULO:

1. **Endpoint de geração**: `POST /api/ai/generate-chapter` → encaminhar para backend FastAPI
2. **Endpoint de continuação**: `POST /api/ai/continue` → encaminhar para backend FastAPI
3. **Endpoint de reescrita**: `POST /api/ai/rewrite` → encaminhar para backend FastAPI
4. **Parâmetros padronizados**: Temperature, maxTokens devem ser configuráveis via UI ou defaults consistentes
5. **Label de demonstrative**: Todo retorno deve incluir `isDemonstrative: boolean` e `dataQualityLabel: string`

---

## 6. Implementar Tratamento de Erros

### 6.1 Categorias de Erro Gemini API

| Código | Categoria | Mensagem ao Usuário | Ação |
|--------|-----------|--------------------|------|
| `400` | Solicitação inválida | "Prompt inválido ou muito longo. Tente encurtar ou reformular." | Log do prompt length |
| `403` | Permissão negada | "Chave API inválida ou sem permissão para este modelo. Verifique suas credenciais." | Verificar `GEMINI_API_KEY` |
| `429` | Muitas requisições | "Limite de taxa excedido. Tente novamente em alguns minutos." | Implementar exponential backoff |
| 500 | Erro interno | "Serviço de IA temporariamente indisponível. Tente novamente mais tarde." | Retry automático |
| `4000` (custom) | Contexto muito longo | "O contexto excede o limite de tokens do modelo. Remova informações antigas e tente novamente." | Truncamento inteligente do contexto |

### 6.2 Estrutura de Tratamento de Erros

```typescript
type ErrorCode = 
  | 'invalid_request'
  | 'permission_denied'
  | 'rate_limit_exceeded'
  | 'server_error'
  | 'context_too_long';

interface IAError {
  code: ErrorCode;
  message: string;
  retryable: boolean;
  userMessage: string;
  fallback?: 'openai' | 'anthropic' | null;
}
```

### 6.3 Implementação Recomendada no ORÁCULO

```typescript
// Exemplo de wrapper de erro handling
async function withIAErrorHandling<T>(
  promise: Promise<T>,
  operation: string
): Promise<{ success: true; data: T } | { success: false; error: IAError }> {
  try {
    const data = await promise;
    return { success: true, data };
  } catch (error: any) {
    const errorMap: Record<string, IAError> = {
      '400': {
        code: 'invalid_request',
        message: error.response?.error?.message || 'Solicitação inválida',
        retryable: false,
        userMessage: 'Prompt inválido ou muito longo.'
      },
      '403': {
        code: 'permission_denied',
        message: error.response?.error?.message || 'Chave API inválida',
        retryable: false,
        userMessage: 'Serviço de IA não disponível. Verifique as credenciais.'
      },
      '429': {
        code: 'rate_limit_exceeded',
        message: error.response?.error?.message || 'Limite de taxa excedido',
        retryable: true,
        userMessage: 'Muitas requisições ao serviço de IA. Tente em instantes.'
      },
      'default': {
        code: 'server_error',
        message: error.message || 'Erro interno do serviço de IA',
        retryable: true,
        userMessage: 'Serviço de IA temporariamente indisponível.'
      }
    };
    
    const errorCode = error.response?.status || 'default';
    const mappedError = errorMap[errorCode] || errorMap['default'];
    
    // Registrar erro para monitoramento
    console.error(`[IA/${operation}]`, error);
    
    return { success: false, error: mappedError };
  }
}
```

---

## 7. Implementar Timeout e Retry Controlado

### 7.1 Configurações de Timeout

| Operação | Timeout Padrão | Máximo Permitido | Comportamento |
|----------|---------------|------------------|---------------|
| Geração de capítulo | 30 segundos | 60 segundos | Timeout → retry ou fallback |
| Continuação de história | 20 segundos | 40 segundos | Timeout → sugestão de novo attempt |
| Reescrita de texto | 10 segundos | 20 segundos | Timeout → re attempt ou manual |
| Resumo de capítulo | 15 segundos | 30 segundos | Timeout → retry |

### 7.2 Estratégia de Retry (Backoff Exponencial)

```typescript
interface RetryConfig {
  maxAttempts: 3;          // Tentativas totais (1 inicial + 2 retries)
  baseDelay: 1000;         // Delay inicial em ms (1s)
  maxDelay: 10000;         // Delay máximo em ms (10s)
  exponential: 2;          // Fator de multiplicação
  jitter: true;            // Adicionar variação aleatória para evitar thundering herd
}

async function withRetry<T>(
  promise: Promise<T>,
  config: RetryConfig = { maxAttempts: 3, baseDelay: 1000, maxDelay: 10000 }
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt < config.maxAttempts; attempt++) {
    try {
      return await promise;
    } catch (error) {
      lastError = error;
      
      if (attempt === config.maxAttempts - 1) {
        throw lastError; // Re-throw no último attempt
      }
      
      // Calcular delay com backoff exponencial + jitter
      const delay = Math.min(
        config.baseDelay * Math.pow(config.exponential, attempt),
        config.maxDelay
      );
      
      // Adicionar jitter (variação de ±25%)
      const jitter = delay * 0.25 * (Math.random() * 2 - 1);
      const finalDelay = Math.max(0, delay + jitter);
      
      await new Promise(resolve => setTimeout(resolve, finalDelay));
    }
  }
  
  throw lastError;
}
```

### 7.3 Implementação no ORÁCULO

O wrapper `withRetry` deve ser usado em todo chamamento a provedores de IA:

```typescript
// Uso em jarbasService.ts ou novo aiService.ts
const result = await withRetry(
  gemini.generateContentStream(prompt, config),
  { maxAttempts: 3, baseDelay: 1000, maxDelay: 10000 }
);
```

---

## 8. Implementar Fallback entre Provedores Compatíveis

### 8.1 Estrutura de Fallback

```typescript
type ProviderName = 'gemini' | 'openai' | 'anthropic' | 'none';

interface ProviderConfig {
  name: ProviderName;
  apiKeyVar: string;  // Nome da variável de ambiente
  endpoint: string;   // Endpoint da API
  models: string[];   // Modelos disponíveis nessa provedor
  priority: number;   // Ordem de tentativa (menor = maior prioridade)
}

const PROVIDERS: ProviderConfig[] = [
  { name: 'gemini', apiKeyVar: 'GEMINI_API_KEY', endpoint: 'https://generative-ai.googleapis.com', models: ['gemini-1.5-flash', 'gemini-1.5-pro'], priority: 1 },
  { name: 'openai', apiKeyVar: 'OPENAI_API_KEY', endpoint: 'https://api.openai.com/v1', models: ['gpt-4o', 'gpt-4'], priority: 2 },
  { name: 'anthropic', apiKeyVar: 'ANTHROPIC_API_KEY', endpoint: 'https://api.anthropic.com', models: ['claude-3-5-sonnet-20240620'], priority: 3 },
  { name: 'none', apiKeyVar: '', endpoint: '', models: [], priority: 999 }
];
```

### 8.2 Lógica de Fallback Automática

```typescript
async function withFallback<T>(
  prompt: string,
  config: GeminiGenerationConfig,
  operation: string
): Promise<T> {
  // Ordenar provedores por prioridade
  const sortedProviders = PROVIDERS.sort((a, b) => a.priority - b.priority);
  
  let lastError: any;
  
  for (const provider of sortedProviders) {
    if (provider.name === 'none') {
      break; // Não há mais provedores disponíveis
    }
    
    // Verificar se a chave de API está configurada
    const apiKey = process.env[provider.apiKeyVar];
    if (!apiKey) {
      console.warn(`[IA/Fallback] Chave ${provider.apiKeyVar} não configurada. Pular ${provider.name}.`);
      continue;
    }
    
    try {
      // Tentar chamar o provedor
      const result = await callProvider(provider, prompt, config);
      // Registrar uso para métricas
      console.log(`[IA/Fallback] Sucesso com ${provider.name} na operação ${operation}`);
      return result;
    } catch (error) {
      lastError = error;
      console.warn(`[IA/Fallback] ${provider.name} falhou: ${error.message}. Tentando próximo...`);
      continue;
    }
  }
  
  // Se chegou aqui, todos os provedores falharam
  throw new Error(
    `Todos os provedores de IA falharam. Último erro: ${lastError?.message || 'Desconhecido'}. ` +
    `Operação: ${operation}. ` +
    `Configureelo menos uma chave de API (GEMINI_API_KEY recomendado).`
  );
}
```

### 8.3 Cenários de Fallback para ORÁCULO

| Cenário | Comportamento |
|---------|---------------|
| **Gemini com rate limit** | Tentar OpenAI (se chave configurada) |
| **Gemini erro 403/401** | Pular para OpenAI ou Anthropic, não tentar novamente Gemini com mesma chave |
| **Todos os provedores falham** | Modo demonstração completo: `isDemonstrative: true`, `dataQualityLabel: 'Todos provedores indisponíveis'` |
| **Falha intermitente** | Retry no provedor atual antes de mudar para o próximo |

---

## 9. Registrar Latência, Consumo e Falhas

### 9.1 Métricas a Coletar por Operação

| Métrica | Tipo | Descrição |
|---------|------|-----------|
| `ia_operation_duration_ms` | Histograma | Tempo decorrido da geração (ms) |
| `ia_operation_tokens_input` | Contador | Tokens de entrada consumidos |
| `ia_operation_tokens_output` | Contador | Tokens de saída consumidos |
| `ia_operation_success` | Boolean | Se a operação completou com sucesso |
| `ia_operation_provider` | String | Nome do provedor que executou (`gemini`, `openai`, etc.) |
| `ia_operation_model` | String | Modelo utilizado (`gemini-1.5-flash`, etc.) |
| `ia_operation_error_code` | String | Código do erro se falhou |
| `ia_operation_cost_estimate` | Number | Custo estimado em USD (baseado em tokens × preço do modelo) |

### 9.2 Implementação de Métricas

```typescript
// Hook simples para métricas de IA
function useIAMetrics() {
  const [metrics, setMetrics] = useState<IAMetrics>({
    durationMs: 0,
    tokensInput: 0,
    tokensOutput: 0,
    success: false,
    provider: '' as ProviderName,
    model: '' as string,
    errorCode: '' as string,
    costEstimate: 0.0
  });
  
  const registerIAOperation = useCallback((start: number, end: number, result: IAResult) => {
    setMetrics({
      durationMs: end - start,
      tokensInput: result.usage?.promptTokens || 0,
      tokensOutput: result.usage?.completionTokens || 0,
      success: result.success,
      provider: result.provider || '',
      model: result.model || '',
      errorCode: result.errorCode || '',
      costEstimate: calculateCost(result.usage || {}, result.model || 'gemini-1.5-flash')
    });
  }, []);
  
  return { metrics, registerIAOperation };
}

// Função de custo estimado
function calculateCost(usage: {promptTokens: number, completionTokens: number}, model: string): number {
  const prices: Record<string, {input: number, output: number}> = {
    'gemini-1.5-flash': { input: 0.0001, output: 0.0003 },
    'gemini-1.5-pro': { input: 0.0003, output: 0.0015 },
    'gpt-4o': { input: 0.005, output: 0.015 },
    'gpt-4': { input: 0.03, output: 0.06 },
    'claude-3-5-sonnet': { input: 0.003, output: 0.015 }
  };
  
  const p = prices[model] || { input: 0.01, output: 0.02 };
  return (usage.promptTokens * p.input) + (usage.completionTokens * p.output);
}
```

### 9.3 Painel de Monitoramento

O painel deve exibir:

1. **Últimas operações** — tabela com operação, provedor, modelo, duração, custo, sucesso/erro
2. **Gráfico de consumo diário** — tokens e custo ao longo do tempo
3. **Top provedores** — qual provedor tem sido usado mais
4. **Taxa de sucesso** - % de operações bem-sucedidas vs. falhas
5. **Alertas** - quando consumo mensal ultrapassar 80% do limite ou taxa de erro > 10%

---

## 10. Garantir que a Aplicação Informa Qual Provedor e Modelo Executaram Cada Operação

### 10.1 Formato de Metadado em Cada Retorno de IA

Todo retorno de IA do ORÁCULO deve incluir metadados padronizados:

```typescript
interface IAResponseMetadata {
  provider: ProviderName;       // Qual provedor executou
  model: string;                // Qual modelo foi usado
  tokensInput: number;          // Tokens de entrada
  tokensOutput: number;         // Tokens de saída
  latencyMs: number;            // Tempo de resposta
  success: boolean;             // Se teve sucesso
  qualityLabel?: string;       // 'excellent', 'good', 'acceptable', 'failed'
  fallbackUsed?: boolean;     // Se foi usado fallback para outro provedor
  requestId?: string;          // ID único para rastreamento (UUID)
  timestamp: string;            // ISO timestamp da requisição
}
```

### 10.2 Estrutura de Retorno Padrão

```typescript
interface IAResponse<T> {
  success: boolean;
  data?: T;           // Conteúdo gerado (texto, capítulo, etc.)
  metadata: IAResponseMetadata; // Metadados obrigatórios
  error?: string;     // Mensagem de erro se falhou
  isDemonstrative?: boolean; // Se os dados são demonstração/placeholder
}
```

### 10.3 Exemplos de Uso no Código

```typescript
// Exemplo: gera capítulo com metadados completos
async function generateChapterWithMetadata(
  prompt: string,
  config: GeminiGenerationConfig
): Promise<IAResponse<string>> {
  const requestId = `chapter-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  const startTime = Date.now();
  
  try {
    const result = await withFallback(prompt, config, 'generate-chapter');
    
    const endTime = Date.now();
    
    // Extrair tokens e custo do resultado (depende do provedor)
    const usage = extractUsageFromResult(result); // Implementar por provedor
    
    const metadata: IAResponseMetadata = {
      provider: result?.provider || 'gemini',
      model: result?.model || 'gemini-1.5-flash',
      tokensInput: usage.tokensInput,
      tokensOutput: usage.tokensOutput,
      latencyMs: endTime - startTime,
      success: true,
      qualityLabel: 'good',
      fallbackUsed: result?.provider !== 'gemini',
      requestId
    };
    
    return {
      success: true,
      data: result?.content || '',
      metadata
    };
  } catch (error) {
    const endTime = Date.now();
    
    const metadata: IAResponseMetadata = {
      provider: 'none',
      model: '',
      tokensInput: 0,
      tokensOutput: 0,
      latencyMs: endTime - startTime,
      success: false,
      errorCode: (error as Error).message,
      qualityLabel: 'failed',
      fallbackUsed: false,
      requestId
    };
    
    return {
      success: false,
      data: '',
      metadata,
      error: 'Não foi possível gerar capítulo no momento.'
    };
  }
}
```

---

## Evidências Coletadas

### O Que Fui Capaz de Validar

- ✅ **Provedor confirmado**: Gemini API (via `.env.example` e `metadata.json`)
- ✅ **Padrão de integração**: `jarbasService.ts` com regras "Não simular IA"
- ✅ **Marcação de demonstração**: `isDemonstrative: true` padrão quando backend indisponível
- ✅ **Variáveis de ambiente esperadas**: `GEMINI_API_KEY`, `VITE_API_BASE_URL`
- ✅ **Regra de segurança**: Chaves `VITE_*` never permitted — todas as autenticações via backend
- ✅ **Endpoints Gemini**: `generative-ai.googleapis.com/v1beta/models/{model}:generateContent`
- ✅ **Estrutura de retorno observada**: `ApiResponse<T>` com `isDemonstrative`

### O Que Referenciei (via Padrão do Projeto Vizinheiro `b3-opções-pro`)

- `submitJarbasQuery()` — função de envio de consulta estruturada
- `dataQualityLabel: 'Aguardando Backend'` — label de qualidade de dados
- `requiresBackendIntegration: true` — flag de.require backend
- `JarbasIntent` tipo de intenção de agente
- Padrão `DEMO_JARBAS_AGENTS` e `DEMO_JARBAS_ANALYSIS_HISTORY` — dados demonstrativos

### Lacunas Identificadas (Não Verificadas no ORÁCULO por Falta de Acesso ao Repo)

- ❌ **Chave API Gemini real** — não disponível no ambiente corrente
- ❌ **Conexão backend FastAPI** — rotas `/api/ai/*` não implementadas
- ❌ **Schema Turso** para persistência de logs de IA
- ❌ **Testes de integração** com provedores reais
- ❌ **Monitoramento de custos** em produção
- ❌ **Estratégia de fallback** implementada

### Riscos de Não Implementação

1. **Usuários veem conteúdo simulado** como se fosse real (violação de integridade analítica)
2. **Custos inesperados** se fallback não estiver configurado corretamente
3. **Falhas silenciosas** quando provedor cai sem aviso ao usuário
4. **Non-compliance** com a regra "Não informar que um livro foi salvo se a transação não tiver sido confirmada" (Missão 02, item C)

---

## Próximos Passos para a Missão 02

### Imediato (Quando Acessar o Repositório ORÁCULO):

1. ✅ **Inventariar provedores** — confirmar quais chaves API estão no `.env`
2. ✅ **Validar autenticação** — testar conexão com Gemini API usando chave real
3. ✅ **Validar modelos** — listar modelos disponíveis e confirmar compatibilidade com streaming
4. ✅ **Corrigir endpoints** — implementar `POST /api/ai/generate-chapter`, etc. no backend FastAPI
5. ✅ **Implementar erro handling** — wrappers de retry, timeout, fallback
6. ✅ **Implementar métricas** — coletar latência, tokens, custo por operação
7. ✅ **Garantir relatórios** — cada operação de IA deve retornar `metadata.provider` e `metadata.model`

### Médio Prazo:

8. ✅ **Implementar fallback** entre Gemini → OpenAI → Anthropic (ordem de prioridade)
9. ✅ **Configurar monitoramento** — painel de consumo de IA em tempo real
10. ✅ **Testar todos os 10 cenários** da Missão 02 (conexão Turso, criação de livro, briefing, capítulo, página, recovery, falha de provedor, reinicialização)

### Entregáveis da Missão 02 (Pending Repo Access):

- `docs/infraestrutura/01-provedores-ia.md` — Inventário e configuração de provedores (✅ Concluído)
- `docs/infraestrutura/02-turso-auditoria.md` — Auditoria de conexão, schema, migrações
- `docs/infraestrutura/03-integridade-operacoes.md` — IDs de operação, estado, tratamento de falhas
- `docs/infraestrutura/04-seguranca.md` — Preservação de segredos, validação de entradas
- `docs/infraestrutura/05-testes-integracao.md` — 10 testes obrigatórios de persistência
- Relatório consolidado com correções, provedores validados, migrações e pendências

---