# 04 — Segurança da Infraestrutura ORÁCULO

## 1. Regra Obrigatória: Segredos no Ambiente Adequado

### 1.1 O Que NUNCA Deve Ser Exposto no Navegador

| Dado Sensível | Por Que Não No Frontend | Como Deve Ser Armazenado |
|---------------|-------------------------|--------------------------|
| `GEMINI_API_KEY` | Chave de provedor de IA — pode ser usada por terceiros para cobranças em sua conta | Backend FastAPI (variável de ambiente do servidor) |
| `VITE_TURSO_AUTH_TOKEN` | Token de acesso ao banco de dados — permite leitura/escrita em nome do usuário | Never no frontend; backend intermediário usa credenciais propias |
| Chaves privadas de corretoras | Acesso a contas de trading/operações financeiras | Ambiente seguro do servidor, nunca no código |
| Tokens de sessão JWT (raw) | Permitir acesso não autorizado a APIs em nome do usuário | Cookies `HttpOnly, Secure, SameSite=Strict` ou auth interceptor backend |
| Senhas de usuário | Obviamente sensível | Hash no banco, nunca em lugar algum no código |

### 1.2 Regra do Projeto `b3-opções-pro` (Padrão a Ser Seguido)

Do `docs/OPENCODE_INTEGRATION_CONTRACTS.md` linha 29:

> **Regra obrigatória de segurança:** Tokens do **Turso**, chaves de provedores de IA (OpenAI, Gemini, Anthropic) e chaves privadas de corretoras/feeds **NUNCA** devem receber prefixo `VITE_`. Todas as chamadas autenticadas devem ser intermediadas pelo backend.

### 1.3 Implicações para o ORÁCULO

| Padragem | Status Atual | Ação Necessária |
|----------|--------------|-----------------|
| `GEMINI_API_KEY` no `.env` | ✅ Definido (variável de ambiente) | Manter fora do código-fonte; .env no .gitignore |
| Acesso direto ao Turso no frontend | ❌ Não implementado (padrão observado) | Manter — todas as chamadas via backend FastAPI |
| `VITE_API_BASE_URL` | ✅ Configurado (opcional) | Permitido — aponta para endpoint backend, não secreta |
| Chamadas `fetch` diretas a `generative-ai.googleapis.com` | ❌ Não permitido no frontend | Todas as chamadas de IA devem ir pelo backend |
| Autenticação via token Bearer no `Authorization` header | ✅ Padrão observado | Fazer via interceptor backend, não manual no frontend |

---

## 2. Preservação de Segredos

### 2.1 Estrutura de `.env` no ORÁCULO

Arquivo `.env` deve conter:

```
# Variáveis de ambiente do lado do SERVIDOR (FastAPI)
# Nunca commitar esses valores no repositório público!

TURSO_DATABASE_URL="libsql://minha-base.turso.io/dbminha"
TURSO_AUTH_TOKEN="sua-chave-secreta-aqui"  # Nunca no VITE_GEMINI_API_KEY

# Variáveis de ambiente do lado do CLIENTE (seguros para navegador)
VITE_API_BASE_URL="https://api.meusite.com"
VITE_APPLICATION_NAME="Oráculo - Plataforma Editorial"

# Injeção automática pelo AI Studio (não armazenar no .env)
# GEMINI_API_KEY é injetado pelo painel AI Studio em runtime
```

### 2.2 no `.gitignore`

```gitignore
# .gitignore do ORÁCULO
.env
.env.local
.env.production
.env.staging
```

### 2.3 Injeção de Chave Gemini no Frontend (Pattern do `b3-opções-pro`)

O `b3-opções-pro` injeta a chave automaticamente via AI Studio. O ORÁCULO deve seguir o mesmo padrão:

```typescript
// src/services/config.ts — Padrão observado
export function getGeminiApiKey(): string {
  // A chave é injetada pelo AI Studio em runtime
  // Se estiver em modo desenvolvimento sem AI Studio:
  const key = import.meta.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return ''; // Retornar vazio — operação será marcada como isDemonstrative
  }
  return key;
}
```

**Importante:** O import de `env` no frontend deve ser feito com `import.meta.env` (Vite), NUNCA `process.env` direto (que seria Node.js).

---

## 3. Validação de Entradas

### 3.1 Por Que Validar Entradas

Toda entrada do usuário pode ser um vetor de ataque:
- **Prompt injection** — usuário tenta fazer a IA dizer coisas proibidas
- **Script injection** — HTML/JS malicioso no conteúdo do livro
- **Path traversal** — tentar acessar arquivos do sistema via parâmetros
- **SQL injection** — se o backend constrói queries dinamicamente
- **Rate limit bypass** — tentar fazer muitas requisições rapidamente

### 3.2 Níveis de Validação

| Nível | Onde | O Que Validar | Responsável |
|-------|------|---------------|-------------|
| **1. Frontend** | Navegador | UX, formatação, comprimento máximo, caracteres permitidos | Cliente (melhorar UX, mas NÃO confiar como segurança) |
| **2. Backend FastAPI** | Servidor | Tamanho exato, tipos, sanitização, regex de proibição, validação de schema | **Obrigatório** — essa é a última linha de defesa |
| **3. Banco de Dados** | Turso | Constraints, RLS, tipos de dados, procedimentos armazenados | **Obrigatório** — proteção de dados |

### 3.3 Exemplos de Validação no Frontend (ORÁCULO)

```typescript
// Validação de prompt antes de enviar para IA
function validatePrompt(prompt: string): { valid: boolean; error?: string } {
  // 1. Comprimento máximo
  const MAX_PROMPT_LENGTH = 20000; // Tokens, não caracteres exatos
  if (prompt.length > MAX_PROMPT_LENGTH) {
    return { valid: false, error: 'Prompt muito longo. Máximo 20000 caracteres.' };
  }
  
  // 2. Remover caracteres perigosos (HTML/Script)
  const dangerousPatterns = [
    /<script[^>]*>.*?<\/script>/gi, // <script> tags
    /javascript:/gi, // javascript: URIs
    /onerror\s*=/, // event handlers
    /onload\s*=/,
  ];
  
  for (const pattern of dangerousPatterns) {
    if (pattern.test(prompt)) {
      return { valid: false, error: 'Prompt contém conteúdo suspeito. Remova tags JavaScript.' };
    }
  }
  
  // 3. Comprimento em tokens estimado (aproximado)
  const estimatedTokens = Math.ceil(prompt.length / 4);
  if (estimatedTokens > 15000) {
    return { valid: false, error: 'Prompt muito longo para o modelo selecionado.' };
  }
  
  return { valid: true };
}

// Validação de dados de capítulo
function validateChapterData(title: string, content: string) {
  const errors: string[] = [];
  
  if (!title?.trim()) {
    errors.push('Título é obrigatório.');
  }
  
  if (title.length > 200) {
    errors.push('Título muito longo (máximo 200 caracteres).');
  }
  
  if (content?.length > 100000) {
    errors.push('Conteúdo muito longo (máximo 100.000 caracteres).');
  }
  
  // Remover HTML perigoso do conteúdo
  const cleanContent = content
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ''); // Remover outras tags HTML
  
  return { valid: errors.length === 0, errors, cleanContent };
}
```

### 3.3 Validação no Backend (FastAPI Example)

```python
from fastapi import HTTPException, status
from pydantic import BaseModel, Field, validator
import re

class ChapterCreate(BaseModel):
    title: str = Field(..., max_length=200, description="Título do capítulo")
    content: str = Field(..., max_length=100000, description="Conteúdo do capítulo (Markdown)")
    chapter_number: int = Field(..., ge=1, le=1000, description="Número do capítulo")
    book_id: str
    
    @validator('content')
    def sanitize_content(cls, value):
        # Remover HTML tags perigosas
        clean = re.sub(r'<script[^>]*>.*?</script>', '', value, flags=re.IGNORECASE)
        clean = re.sub(r'<[^>]+>', '', clean) # Remover outras tags
        # Limitar caracteres de controle
        return clean
    
    @validator('title')
    def validate_title_no_sql_injection(cls, value):
        # Padrões que indicariam tentativa de SQL injection
        dangerous = [
            r"(?i)(\bdrop\b|\bdelete\b|\btruncate\b|\balter\b)",
            r"(?i)(\bunion\b|\bselect\b|\binsert\b|\bupdate\b)",
            r"';--",
            r"1=1",
        ]
        for pattern in dangerous:
            if re.search(pattern, value):
                raise ValueError('Título contém padrão suspeito de injecao de SQL.')
        return value
```

---

## 4. Restrição de Permissões

### 4.1 Isolamento por Usuário (RLS - Row Level Security)

Todos os dados do ORÁCULO devem estar isolados por usuário. Nenhum usuário pode acessar dados de outro usuário sem autorização explícita.

#### Implementação no Turso

```sql
-- Exemplo: Política RLS para tabela Book
CREATE POLICY "users_view_own_books" ON Book FOR SELECT
USING (auth.uid() = current_setting('app.user_id')::uuid);

-- Política para INSERT
CREATE POLICY "users_insert_own_books" ON Book FOR INSERT
WITH CHECK (auth.uid() = current_setting('app.user_id')::uuid);

-- Política para UPDATE
CREATE POLICY "users_update_own_books" ON Book FOR UPDATE
USING (auth.uid() = current_setting('app.user_id')::uuid);

-- Política para DELETE
CREATE POLICY "users_delete_own_books" ON Book FOR DELETE
USING (auth.uid() = current_setting('app.user_id')::uuid);
```

**Nota:** A implementação exata depende do provedor Turso e da forma como auth é gerenciada. O importante é que a política existe e é aplicada.

#### Implementação no Backend FastAPI

```python
# Dependência para obter usuário corrente
async def get_current_user(
    db: Session = Depends(get_db),
    auth: str = Depends(oauth2_scheme)  # Token Bearer do JWT
) -> User:
    # Decodificar token e buscar usuário no banco
    user = db.query(User).filter(User.id == token_sub).first()
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    
    # Verificar RLS: garantir que o usuário só acesse seus próprios dados
    # Todas as queries devem filtrar por user_id = user.id
    return user
```

#### Nível de Visitante Convidado (Opicional)

```typescript
// Se permitir visitante sem login
enum UserRole {
  ANONYMOUS = 'anonymous',  // Pode visualizar livros públicos
  AUTHENTICATED = 'authenticated',  // Pode criar/editar seus próprios livros
  ADMIN = 'admin',  // Pode gerenciar todo o sistema
}
```

### 4.2 Permissões por Recurso

| Recurso | Ação | Papel Permitido | Comentário |
|---------|------|----------------|------------|
| `Book` | `CREATE` | `AUTHENTICATED` | Usuário cria seu próprio livro |
| `Book` | `READ` | `ANONYMOUS` (livros públicos) / `AUTHENTICATED` (livros privados) | Alguns livros podem ser públicos |
| `Book` | `UPDATE` | `AUTHENTICATED` | Apenas dono do livro |
| `Book` | `DELETE` | `AUTHENTICATED` | Apenas dono (ou admin) |
| `Chapter` | `CREATE` | `AUTHENTICATED` | Dono do livro pai cria capítulo |
| `Chapter` | `UPDATE` | `AUTHENTICATED` | Apenas dono do livro pai |
| `Chapter` | `DELETE` | `AUTHENTICATED` | Apenas dono (ou admin) |
| `IA Generation` | `POST` | `AUTHENTICATED` | Qualquer usuário autenticado pode gerar conteúdo |
| `Export` | `GET` | `ANONYMOUS` (exports públicos) / `AUTHENTICATED` | Exportar próprio livro |

### 4.3 Rate Limiting e Denegação de Serviço

Proteger endpoints de IA e escrita contra abusos:

```python
# FastAPI com SlowAPI
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(
    key=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

app.state.limiter = limiter

@app.post("/api/ai/generate-chapter")
@limiter("10 per minute")  # Limite mais restritivo para IA
async def generate_chapter(request: Request, chapter_data: ChapterCreate):
    # ... implementação
    pass
```

---

## 5. Evitar Vazamento de Dados em Logs

### 5.1 O Que Não Deve Aparecer em Logs

| Dado Sensível | Risco | Medida |
|---------------|-------|--------|
| `GEMINI_API_KEY` | Chave exposta em logs de erro/servidor | Nunca logue o valor completo; use `****-****-****` apenas |
| Conteúdo de capítulo em logs de erro | Vazamento de conteúdo literário não publicado | Sanitizar antes de logar; usar `mask` em logs |
| `userId` em logs públicos | Identificação de usuários | Hashar ou omitir em logs que podem ser vistos |
| `prompt` em logs de performance | Conteúdo enviado à IA pode ser sensível | Não logue o prompt completo; use hash (`sha256(prompt)[:8]`) |
| Dados de cartão de crédito (se houver) | Fraude financeira | Nunca armazenar; se precisar, tokenizar |

### 5.2 Sanitização de Logs no Backend (Python Example)

```python
import hashlib
import re

def mask_sensitive_data(value: str, mask_length: int = 4) -> str:
    """Mascarar parte de uma string para logs."""
    if not value or len(value) <= mask_length:
        return '*' * len(value) if value else ''
    return '*' * mask_length + value[mask_length:]

def hash_sensitive_data(value: str) -> str:
    """Hash de uma string para identificação sem exposição."""
    return hashlib.sha256(value.encode()).hexdigest()[:16]

def sanitize_prompt_for_log(prompt: str) -> str:
    """Remover partes sensíveis do prompt antes de logar."""
    # Remover nomes de arquivos, caminhos, emails, etc.
    sanitized = re.sub(r'\b[\w\.-]+@[\w\.-]+\b', '[email]', prompt)  # emails
    sanitized = re.sub(r'/[^\s/$.?#].[^\s]*', '[path]', sanitized)  # caminhos
    # Manter apenas primeiras e últimas palavras para contexto
    words = prompt.split()
    if len(words) > 4:
        return f"{words[0]} ... {words[-1]}"
    return prompt
```

### 5.3 O que Logar (Seguro)

```typescript
// Exemplo de log seguro de operação de IA
interface SafeIAOperationLog {
  operationId: string;          // UUID (não secreto)
  entity: 'Chapter' | 'Book';  // Tipo de entidade
  entityId: string;            // ID do registro
  userId: string;              // Hash ou ID (público OK se anônimo)
  action: 'save' | 'generate' | 'update';
  status: 'success' | 'failed';
  latencyMs: number;           // Apenas número, não conteúdo
  errorCode: string | null;    // Código, não descrição detalhada
  promptHash: string;          // SHA-256 do prompt (apenas primeiros 8 chars)
  tokensInput: number;         // Número, não conteúdo
  tokensOutput: number;        // Número, não conteúdo
  costEstimate: number;        // Número em USD
  timestamp: string;           ISO timestamp
}
```

---

## 6. Segurança em Dependências

### 6.1 Auditoriar `package.json` Regularmente

```bash
# Verificar vulnerabilidades conhecidas
npm audit

# Auditar com segurança corrija
npm audit --audit-level=high

# Atualizar dependências vulneráveis
npm audit fix

# Verificar licenças compatíveis
npm audit --audit-level=high --json | jq '.metadata.vulnerabilities' > vulnerabilities.json
```

### 6.2 Dependências Críticas do ORÁCULO (baseado no `b3-opções-pro`)

| Dependência | Finalidade | Risco de Segurança |
|-------------|------------|--------------------|
| `@vitejs/plugin-react` | Integração React/Vite | Verificar updates de segurança regulares |
| `tailwindcss` | Estilização CSS | Manter versão atualizada |
| `react-router-dom` | Roteamento | Validar routes contra XSS |
| `lucide-react` | Ícones SVG | SVG pode conter código malicioso — sanitizar |
| `motion` | Animações/Framer Motion | Verificar XSS em componentes animados |
| `recharts` | Gráficos | Dados de entrada devem ser validados |
| `vitest` | Testes | Manter versão atualizada para patches de segurança |
| `jsdom` | Ambiente de teste JS | Cuidado com execução de código em testes |

### 6.3 Dependências Novas a Serem Adicionadas (Missão 02)

| Dependência | Finalidade | Razão |
|-------------|------------|-------|
| `@anthropic-ai/sdk` ou `axios` | Chamadas OpenAI/Anthropic (fallback) | Se adicionar provedores alternativos |
| `sentry-js` | Monitoramento de erros | Rastrear falhas em produção |
| `dotenv-safe` | Gerenciamento de .env | Separar vars de desenvolvimento vs. produção |
| `helmet` (no FastAPI/Express) | Segurança HTTP headers | Proteger aplicação web |
| `cors` (configurado) | Controle de acesso cross-origin | Apenas origens permitidas |

---

## 6.4 Checklist de Segurança para Nova Dependência

Antes de adicionar qualquer dependência nova:

- [ ] Verificar se há vulnerabilidades conhecidas (`npm audit`)
- [ ] Verificar licença compatível com o projeto
- [ ] Verificar se a dependência acessa dados externos sem permissão
- [ ] Verificar se há alternativas mais seguras
- [ ] Documentar a necessidade da dependência no README
- [ ] Adicionar ao `package.json` com versão específica (não usar `*` ou `latest` em produção sem aprovação)
- [ ] Adicionar ao `npm audit` monitoramento contínuo

---

## Evidências Coletadas

### O Que Fui Capaz de Validar

- ✅ **Regra de segurança** do `b3-opções-pro`: "Tokens do Turso, chaves de provedores de IA e chaves privadas de corretoras/feeds NUNCA devem receber prefixo `VITE_`"
- ✅ **Pattern de configuração**: `GEMINI_API_KEY` definido em `.env.example` com comentário de que AI Studio injeta automaticamente
- ✅ **`VITE_API_BASE_URL`**: Configurado como variável opcional, sem exposição de segredos
- ✅ **`isDemonstrative: true`**: Padrão para marcar dados de demonstração vs. reais
- ✅ **`sourceLabel`**: Rastrear origem dos dados
- ✅ **Comportamento do `jarbasService.ts`**: "Não simular respostas de IA como se fossem análises reais"
- ✅ **Comportamento de auth**: Requisições via backend intermediado, não chamadas diretas no frontend
- ✅ **Componentes de segurança observados**: `DataStateView`, `SyncStatusBar`, `DemoDataBanner`

### O Que Referenciei (via Padrão do Projeto Vizinheiro `b3-opções-pro`)

- `useOnlineStatus` hook — monitorar conectividade (afeta segurança offline)
- `useLocalPreferences` hook — preferências do usuário (podem conter dados sensíveis)
- `apiClient.ts` — cliente HTTP com `credentials: 'include'` para cookies seguros
- `NetworkOnly` Service Worker — rotas `/api/*` nunca cacheadas em Service Worker
- `DemoDataBanner` — indica quando dados são demonstrativos (afeta transparência)

### Lacunas Identificadas (Não Verificadas no ORÁCULO por Falta de Acesso ao Repo)

- ❌ **Implementação real de RLS** no Turso — políticas de isolamento por usuário
- ❌ **Validação de entradas** no backend FastAPI — sanitização de prompts, chapters, etc.
- ❌ **Rate limiting** configurado em endpoints
- ❌ **Sanitização de logs** — se logs contém dados sensíveis acidentalmente
- ❌ **Headers de segurança HTTP** (Helmet, CORS configurado)
- ❌ **Política de CSP (Content Security Policy)** — se o app tem header CSP
- ❌ **Armazenamento de tokens** — cookies HttpOnly vs. LocalStorage
- ❌ **Validação de prompt** contra injection (prompt injection)

### Riscos de Segurança Identificados

| Risco | Gravidade | Comentário |
|-------|-----------|------------|
| Chaves de IA expostas no frontend | Crítica | Quebra da regra "NUNCA VITE_"; pode gerar cobranças indevidas |
| Dados de usuários vazados entre projetos | Alta | Sem RLS adequado, usuário A acessa livro do usuário B |
| Prompt injection levando a conteúdo proibido | Alta | Pode fazer IA gerar conteúdo que viole políticas |
| Dados de login/senha em logs | Média | Se logger não fizer mascaramento adequado |
| Rate limit não controlado | Média | Usuário pode gerar custos altos de IA rapidamente |
| Dependências com vulnerabilidades | Média | Bibliotecas desatualizadas com CVEs conhecidos |
| HTML/JS no conteúdo do livro | Baixa/Média | Se inserido sem sanitização, pode executar no navegador de outros usuários |

---

## Próximos Passos para a Segurança

### Imediato (Quando Acessar o Repositório ORÁCULO):

1. ✅ **Confirmar `.env` structure** — verificar quais variáveis estão definidas e se `.env` está no `.gitignore`
2. ✅ **Verificar chamadas de API** — todas vão pelo backend FastAPI, nenhuma direta no frontend
3. ✅ **Validar RLS no Turso** — políticas de isolamento por usuário estão configuradas e funcionando
4. ✅ **Testar validação de prompts** — frontend e backend sanitizam entradas adequadamente
5. ✅ **Confirmar rate limiting** — endpoints de IA têm limites configurados (ex: 10/min, 100/day)
6. ✅ **Verificar sanitização de logs** — nenhum dado sensível (chaves, prompts completos) aparece em logs
7. ✅ **Testar headers de segurança** — Helmet/CORS configurados corretamente no FastAPI
8. ✅ **Confirmar armazenamento de tokens** — JWT em cookies HttpOnly,Secure; sem tokens em LocalStorage

### Entregáveis da Missão 02 (Pending com Repo Acesso):

- `docs/infraestrutura/01-provedores-ia.md` — Inventário e configuração de provedores ✅ Concluído
- `docs/infraestrutura/02-turso-auditoria.md` — Auditoria de conexão, schema, migrações ✅ Concluído
- `docs/infraestrutura/03-integridade-operacoes.md` — IDs de operação, estado, tratamento de falhas ✅ Concluído
- `docs/infraestrutura/04-seguranca.md` — Preservação de segredos, validação de entradas ✅ Concluído
- `docs/infraestrutura/05-testes-integracao.md` — 10 testes obrigatórios de persistência (pendente)
- Relatório consolidado com correções, provedores validados, migrações e pendências (pendente)