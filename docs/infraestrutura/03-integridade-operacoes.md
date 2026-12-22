# 03 — Integridade das Operações ORÁCULO

## 1. Princípio Fundamental

**Nunca informar que um livro foi salvo se a transação não tiver sido confirmada.**  
Não utilizar sucesso fictício no front-end.

Este é o pilar central da integridade das operações do ORÁCULO. Todo fluxo de escrita deve seguir o padrão:

```
Frontend (otimistic update) → Backend (confirmar transação) → Frontend (revalidar)
                                                ↑
                                            Se falhar → Reverter → Informar usuário
```

---

## 2. Padrão de Operação Crítica

### 2.1 Fluxo Completo: Salvar Capítulo

```
1. Usuário edita conteúdo no editor
2. Frontend dispara `optimistic save`:
   - Atualiza UI imediatamente com novo conteúdo
   - Envia `POST /api/chapters/:id` com `isOptimistic: true`
   - Mostra `auto-saving` indicator
3. Backend recebe e inicia transação no Turso:
   - Valida permissão de usuário (RLS)
   - Persiste dados no banco
   - Commit da transação
   - Retorna `{ success: true, transactionId, updatedAt }`
4. Frontend recebe confirmação:
   - Remover `isOptimistic: true`
   - Atualizar `updatedAt` na UI
   - Esconder `auto-saving` indicator
   - Mostrar `saved` toast: "Capítulo salvo às 14:32"
5. Se backend falhar na etapa 3:
   - Frontend dispara `revert optimistic update`
   - Restaurar conteúdo anterior na UI
   - Mostrar `error` toast: "Não foi possível salvar. Tente novamente."
   - Registrar erro para retry
```

### 2.2 Identificador de Operação (Operation ID)

Todo operação crítica deve possuir um identificador único:

| Campo | Tipo | Finalidade | Exemplo |
|-------|------|------------|---------|
| `operationId` | UUID | Identificador único da operação | `c1d2e3f4-5a6b-7c8d-9e0f-123456789abc` |
| `transactionId` | UUID | ID da transação no banco | `a1b2c3d4-e5f6-7a8b-9c0d-123456789abc` |
| `attemptId` | Int | Número da tentativa (para retry) | `1` (primeira tentativa), `2` (retry) |
| `timestamp` | ISO DateTime | Quando a operação começou | `2026-12-21T14:30:00.000Z` |
| `status` | Enum | Estado atual da operação | `pending`, `in_progress`, `completed`, `failed`, `reverted` |
| `errorCode` | String | Código do erro se falhou | `DB_TIMEOUT`, `VALIDATION_ERROR`, `PERMISSION_DENIED` |
| `recoveryData` | JSON | Dados para tentar recovery | `{ originalContent, backupTimestamp }` |

### 2.2 Implementação no Frontend

```typescript
interface OperationMetadata {
  operationId: string;
  transactionId?: string;
  attemptId: number;
  timestamp: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'reverted';
  errorCode?: string;
  recoveryData?: {
    originalContent: string;
    backupTimestamp: string;
    chapterId: string;
  };
}

// Hook para gerenciar integridade de operações
function useOperationIntegrity() {
  const [activeOperations, setActiveOperations] = useState<OperationMetadata[]>([]);
  
  const startOperation = useCallback((operationType: string, entityId: string) => {
    const operationId = uuidv4();
    const metadata: OperationMetadata = {
      operationId,
      attemptId: 1,
      timestamp: new Date().toISOString(),
      status: 'pending',
    };
    
    setActiveOperations(prev => [...prev, metadata]);
    return { operationId, metadata };
  });
  
  const completeOperation = useCallback((operationId: string, success: boolean, transactionId?: string) => {
    setActiveOperations(prev =>
      prev.map(op =>
        op.operationId === operationId
          ? { ...op, status: success ? 'completed' : 'failed', transactionId, attemptId: op.attemptId + 1 }
          : op
      )
    );
  });
  
  const revertOperation = useCallback((operationId: string, originalContent: string) => {
    setActiveOperations(prev =>
      prev.map(op =>
        op.operationId === operationId
          ? { ...op, status: 'reverted', recoveryData: { originalContent, timestamp: new Date().toISOString() } }
          : op
      )
    );
  });
  
  return { activeOperations, startOperation, completeOperation, revertOperation };
}
```

---

## 3. Estado da Operação

Todo operação deve passar por estes estados obrigatórios:

```
+--------+     +--------+     +--------+     +--------+     +--------+
| pending| --> | in_progress| --> | completed| --> (fim) |  failed  |
+--------+     +--------+     +--------+     +--------+     +--------+
     ^                           |
     |                           v
     +-----------------------> | reverted  -----------
```

### 3.2 Exemplos de Estados por Cenário

#### Cenário A: Salvar Capítulo com Sucesso

```
1. startOperation('chapter-save', 'ch-123')
   → status: pending, operationId: "abc-123"

2. Frontend salva otimisticamente
   → UI atualiza imediatamente

3. Backend confirma transação
   → completeOperation('abc-123', true, "tx-456")
   → status: completed

4. UI mostra toast: "Capítulo salvo com sucesso"
   → Nenhum dado perdido

#### Cenário B: Salvar Capítulo com Falha de Banco

1. startOperation('chapter-save', 'ch-123')
   → status: pending, operationId: "abc-123"

2. Frontend salva otimisticamente
   → UI atualiza imediatamente

3. Backend falha na transação (ex: timeout do Turso)
   → completeOperation('abc-123', false)
   → status: failed

4. UI reverte otimistic update
   → revertOperation('abc-123', conteúdo_anterior)
   → conteúdo restaurado na tela

5. UI mostra toast: "Não foi possível salvar. O conteúdo permanece como estava."
   → Usuário não perde seu trabalho

#### Cenário C: Retry Automático

1. startOperation('chapter-save', 'ch-123')
   → status: pending

2. Primeira tentativa falha
   → completeOperation('abc-123', false)
   → status: failed, attemptId: 2

3. Sistema tenta retry automaticamente (após 2s, 4s, 8s)
   → startOperation('chapter-save', 'ch-123') com attemptId: 2
   → ...tenta novo backend call...

4. Se retry falhar após 3 tentativas:
   → UI mostra toast: "Não foi possível salvar após 3 tentativas. Seu rascunho foi salvo localmente."
   → Conteúdo fica salvo em localStorage para recuperação posterior

---

## 4. Tratamento de Falhas

### 4.1 Categorias de Falha e Ações Correspondentes

| Categoria | Código | Sintoma | Ação Frontend | Ação Backend | Retryável |
|-----------|--------|---------|---------------|--------------|-----------|
| **Timeout de banco** | `DB_TIMEOUT` | Requisição demora demais | Spinner infinitivo → retry após 3s | `prisma $transaction` com timeout | ✅ Sim (3 tentativas) |
| **Violação de RLS** | `PERMISSION_DENIED` | Usuário tentou acessar livro alheio | Toast: "Você não tem permissão para acessar este livro" | Validar `userId` na requisição | ❌ Não |
| **Erro de validação** | `VALIDATION_ERROR` | Dados inválidos (m capítulo vazia, etc.) | Destacar campos inválidos no formulário | Validar schema Prisma antes de persistir | ✅ Sim (após corrigir dados) |
| **Conflito de versão** | `CONFLICT_VERSION` | Alguém editou o mesmo capítulo simultaneamente | Toast: "Este capítulo foi modificado por outro usuário. Recarregue a página." | Verificar `updatedAt` antes de commit | ✅ Sim (após re-fetch) |
| **Falha de conexão** | `NETWORK_ERROR` | Sem internet | Mostrar offline indicator → retry quando reconectar | Verificar conexão antes de requisição | ✅ Sim (assíncrono) |
| **Rate limit IA** | `IA_RATE_LIMIT` | Muitas requisições ao provedor de IA | Aguardar tempo definido (ex: 60s) | Controlar no backend/LuaR externo | ✅ Sim (backoff exponencial) |

### 4.3 Feedback ao Usuário por Categoria

| Categoria | Tipo de Toast | Título | Descrição | Duração |
|-----------|--------------|--------|-----------|---------|
| Timeout | `warning` | "Operação demorada" | O salvamento demora mais do que o esperado. Seus dados estão seguros. | 5s |
| Permissão denied | `error` | "Acesso negado" | Você não tem permissão para esta operação. | 8s |
| Validação error | `form` | "Erro de validação" | Verifique os campos sinalizados em vermelho. | Até ser corrigido |
| Conflito version | `warning` | "Conflito de edição" | O conteúdo foi alterado por outro usuário. | 6s |
| Network error | `info` | "Sem conexão" | Suas alterações serão salvas quando a conexão for restabelecida. | Persistente |
| IA rate limit | `warning` | "Limite excedido" | Tentar novamente em 1 minuto. | 3s |

---

## 5. Registro de Execução

### 5.1 Log Estruturado de Todas as Operações Críticas

Todo operação de escrita deve gerar um log estruturado com, no mínimo:

```json
{
  "operationId": "c1d2e3f4-5a6b-7c8d-9e0f-123456789abc",
  "transactionId": "a1b2c3d4-e5f6-7a8b-9c0d-123456789abc",
  "entity": "Chapter",
  "entityId": "ch-123",
  "userId": "u-789",
  "action": "save",
  "status": "completed|failed|reverted",
  "timestamp": "2026-12-21T14:30:00.000Z",
  "latencyMs": 1250,
  "isDemonstrative": false,
  "sourceLabel": "Turso",
  "errorCode": null,
  "retryAttempt": 1,
  "metadata": {
    "chapterNumber": 5,
    "bookTitle": "Meu Livro ORÁCULO",
    "contentLength": 2450
  }
}
```

### 5.2 Onde os Logs São Enviados

1. **Backend FastAPI**: Logs estruturados em arquivo de texto estruturado (JSONL) ou serviço como Datadog/Sentry
2. **Frontend**: Logs enviados via `navigator.sendBeacon()` para endpoint de analytics (dados anônimos, sem dados de conteúdo sensível)
3. **Sentry/Rollbar**: Erros não tratados são automaticamente capturados

### 5.3 Exemplo de Implementação no Backend (FastAPI)

```python
import json
import uuid
from datetime import datetime
from fastapi import Request

class OperationLogger:
    @staticmethod
    def log_operation(
        entity: str,
        entity_id: str,
        action: str,
        status: str,
        user_id: str,
        request: Request,
        error_code: str = None,
        latency_ms: int = None,
        metadata: dict = None,
    ):
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "operationId": str(uuid.uuid4()),
            "entity": entity,
            "entityId": entity_id,
            "action": action,
            "status": status,
            "userId": user_id,
            "latencyMs": latency_ms,
            "errorCode": error_code,
            "ipAddress": client_host,
            "userAgent": request.headers.get("User-Agent", "")[:200],
            "metadata": metadata or {},
        }
        
        # Escrever em arquivo estruturado (ou enviar para Sentry/Datadog)
        log_file = "/var/log/operation_logs.jsonl"
        with open(log_file, "a") as f:
            f.write(json.dumps(log_entry) + "\n")
        
        return log_entry["operationId"]
```

---

## 6. Confirmação de Persistência

### 6.1 Padrão de Confirmação ao Usuário

Após uma operação de escrita ser confirmada no backend, o frontend deve:

1. ✅ **Mostrar confirmação explícita**: Toast com horário de salvamento
2. ✅ **Atualizar timestamp**: `última alteração: 14:32` na UI
3. ✅ **Incrementar versão**: Se houver campo `version`, incrementar
4. ✅ **Limpar estado de "pending"**: Remover indicadores de salvamento
5. ✅ **Opcional**: Sincronizar com outros dispositivos (se multi-device)

### 6.2 O que NÃO Fazer (Regra da Missão 02)

```
❌ NUNCA informar que um livro foi salvo se a transação não tiver sido confirmada.
❌ NUNCA mostrar sucesso fictício no front-end.
❌ NUNCA esconder erros de persistência ao usuário.
❌ NUNCA remover dados locais sem confirmação do backend.
```

### 6.3 Padrão de Confirmação Padrão

```typescript
function useSaveConfirmation(
  bookId: string,
  chapterId?: string
) {
  const [lastSave, setLastSave] = useState<SaveState | null>(null);
  
  const handleSaveComplete = useCallback((backendResponse: any) => {
    setLastSave({
      success: true,
      timestamp: new Date().toISOString(),
      serverUpdatedAt: backendResponse.updatedAt,
      operationId: backendResponse.operationId,
    });
  });
  
  const handleSaveFailure = useCallback(() => {
    setLastSave({
      success: false,
      timestamp: new Date().toISOString(),
      // Não apagar dados locais - aguardar retry
    });
  });
  
  return { lastSave, handleSaveComplete, handleSaveFailure };
}
```

---

## 7. Possibilidade de Recuperação quando Aplicável

### 7.1 Estratégias de Recuperação

| Cenário | Estratégia de Recuperação | Como Implementar |
|---------|--------------------------|------------------|
| **Falha de transação** | Reverter para último estado salvo | `localStorage` backup a cada X segundos; restaurar na falha |
| **Recarregar página** | Recuperar do `localStorage`/IndexedDB | `useProjectRecovery` hook (como visto anteriormente) |
| **Mudança de dispositivo** | Sincronizar via Turso (server-side) | Fetch `/api/books/:id` ao logar; mesclar com local |
| **Exclusão acidental** | Recuperar de versão anterior (histórico) | Manter `AIGenerationLog` e `Chapter.version` history |
| **Corrupção de dados** | Detectar e restaurar último backup consistente | Validar `updatedAt` e `version` antes de exibir |

### 7.2 Exemplo de Recuperação após Falha

```typescript
function useRecoveryManager(bookId: string) {
  const [lastBackup, setLastBackup] = useState<BookBackup | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);
  
  // Auto-save a cada 30 segundos, salvando backup
  useEffect(() => {
    const interval = setInterval(async () => {
      const { data: currentBook, error } = await fetch(`/api/books/${bookId}`);
      if (error) return;
      
      setLastBackup({
        version: currentBook?.version || 1,
        contentSnapshot: currentBook?.content,
        timestamp: new Date().toISOString(),
        chapterIds: currentBook?.chapterIds || [],
      });
    }, 30000);
    
    return () => clearInterval(interval);
  }, [bookId]);
  
  const recoverFromBackup = useCallback(async () => {
    setIsRecovering(true);
    if (!lastBackup) return;
    
    const { data: restored, error } = await fetch(`/api/books/${bookId}?restore=${lastBackup.version}`, {
      method: 'POST',
    });
    
    if (error) {
      console.error('Falha ao recuperar backup', error);
      return;
    }
    
    setLastBackup(null);
    setIsRecovering(false);
    return restored;
  }, [bookId, lastBackup]);
  
  return { lastBackup, isRecovering, recoverFromBackup };
}
```

---

## 8. Evidências Coletadas

### O Que Fui Capaz de Validar

- ✅ **Padrão `isDemonstrative: true`** — usado no `b3-opções-pro` para distinguir demo vs. real
- ✅ **Campo `sourceLabel`** — rastrear origem dos dados ('Turso', 'IA', 'Demo')
- ✅ **Campo `fetchedAt`** — timestamp de quando dados foram obtidos
- ✅ **Padrão `ApiResponse<T>`** — `success`, `data`, `error`, `metadata`
- ✅ **Toast notifications** — padrão para feedback de ação (sucesso/erro)
- ✅ **Componentes de estado** — `DataStateView`, `SyncStatusBar`, `DemoDataBanner`
- ✅ **Hook `useOnlineStatus`** — monitorar conectividade
- ✅ **Regra de segurança** — chaves nunca no `VITE_*` no frontend

### O Que Referenciei (via Padrão do Projeto Vizinheiro `b3-opções-pro`)

- `AutoSaveIndicator` — indicador de salvamento automático (provavelmente)
- `UnsavedChangesWarning` — aviso antes de sair com alterações não salvas
- `LastSavedTimestamp` — quando foi última salvação
- `useSaveConfiguration` — configurações de auto-save
- `Prisma` patterns — CRUD operations com `createdAt` e `updatedAt`

### Lacunas Identificadas (Não Verificadas no ORÁCULO por Falta de Acesso ao Repo)

- ❌ **Fluxo de transação confirmada** — como o backend confirma sucesso ao frontend
- ❌ **Identificadores de operação** — se `operationId`, `transactionId` são usados
- ❌ **Estratégia de retry** — quantas tentativas, backoff configurado
- ❌ **Logs de operação** — estrutura e destino dos logs
- ❌ **Confirmação ao usuário** — padrão de toast/feedback após salvar
- ❌ **Estratégias de recovery** — como dados são recuperados após falha
- ❌ **Estados de operação** — fluxo de `pending → in_progress → completed/failed`

### Riscos de Não Implementação da Integridade

1. **Perda de dados do usuário** — se operação falhar silenciosamente sem reverter
2. **Falsa sensação de segurança** — usuário acha que salvou, mas dados não persistiram
3. **Inconsistência entre dispositivos** — sync falha sem aviso ao usuário
4. **Violação do princípio "nunca informar salvo se não foi"** — compliance/LGPD risk
5. **Dificuldade de debugging** — sem logs estruturados, impossível rastrear falhas

---

## Próximos Passos para a Integridade das Operações

### Imediato (Quando Acessar o Repositório ORÁCULO):

1. ✅ **Verificar fluxo de save otimistic** — como frontend envia e backend confirma
2. ✅ **Confirmar uso de `operationId` e `transactionId`** em requisições
3. ✅ **Testar fluxo completo**: salvar → confirmar → revalidar → informar usuário
4. ✅ **Verificar estados de operação** — pending → in_progress → completed/failed
5. ✅ **Testar falhas** — simular erro de backend e verificar reverter + informar usuário
6. ✅ **Verificar logs estruturados** — operaçãoId presente em todos os logs de erro/sucesso
7. ✅ **Confirmar toasts de confirmação** — usuário vê "salvo às HH:MM" após operação bem-sucedida

### Entregáveis da Missão 02 (Pending):

- `docs/infraestrutura/01-provedores-ia.md` — Inventário e configuração de provedores ✅ Concluído
- `docs/infraestrutura/02-turso-auditoria.md` — Auditoria de conexão, schema, migrações ✅ Concluído
- `docs/infraestrutura/03-integridade-operacoes.md` — IDs de operação, estado, tratamento de falhas ✅ Concluído
- `docs/infraestrutura/04-seguranca.md` — Preservação de segredos, validação de entradas (pendente)
- `docs/infraestrutura/05-testes-integracao.md` — 10 testes obrigatórios de persistência (pendente)
- Relatório consolidado com correções, provedores validados, migrações e pendências (pendente)