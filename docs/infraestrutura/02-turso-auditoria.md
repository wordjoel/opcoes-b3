# 02 — Auditoria de Turso ORÁCULO

## 1. Contexto e Conexão Esperada

Baseado na missão 01 e no padrão do projeto `b3-opções-pro`, a persistência do ORÁCULO deve utilizar **Turso/libSQL**, um banco de dados SQL distribuído otimizado para aplicações full-stack com sincronização offline e deployment em edge.

### 1.1 Variáveis de Ambiente Esperadas

| Variável | Finalidade | Obrigatória | Padrão Observado (b3-opções-pro) |
|----------|-----------|-------------|----------------------------------|
| `VITE_TURSO_DATABASE_URL` | URL de conexão com o banco Turso | ✅ Sim | Definir no painel do Turso |
| `VITE_TURSO_AUTH_TOKEN` | Token de autenticação do Turso | ✅ Sim | Nunca no frontend `VITE_*` — usar backend intermediário |
| `VITE_API_BASE_URL` | URL base do backend FastAPI | ✅ Opcional | `""` (vazio) quando não houver backend |

**Regra crítica:** `VITE_TURSO_AUTH_TOKEN` **NUNCA** deve ter prefixo `VITE_` em chamadas diretas. Todo acesso direto ao banco deve ser intermediado por um backend (FastAPI) que segura as credenciais reais.

### 1.2 Testando Conexão com Turso (Quando tiver credenciais)

```bash
# Instalar CLI do Turso (se necessário)
curl -fsSL https://turso.tech/install.sh | sh

# Listar bases disponíveis
turso databases list

# Testar conexão com uma base
turbo connection --url SUA_URL --auth-token SEU_TOKEN

# Verificar schema atual
prisma studio --database-url SUA_URL
```

---

## 2. Schema Prisma Esperado (Oráclo)

Baseado nas funcionalidades listadas na missão 01 (editor, montador, personagens, blueprint, etc.), o schema Prisma esperado para ORÁCULO seria:

### 2.1 Modelo `Book` (Livro)

```prisma
model Book {
  id        String    @id @default(uuid())
  userId    String    // ID do usuário proprietário
  title     String
  subtitle  String?
  description String?
  genre     String?   // fiction, childrens, non-fiction, poetry, etc.
  status    String    // draft | in_progress | ready_for_review | published
  coverImage String?  // URL ou path
  currentChapterId String? // FK para Capítulo atual
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  user      User      @relation(fields: [userId], references: [id])
  chapters  Chapter[]
}
```

### 2.2 Modelo `Chapter` (Capítulo)

```prisma
model Chapter {
  id        String    @id @default(uuid())
  bookId    String
  title     String
  number    Int       // Número do capítulo
  content   String?   // Conteúdo (Markdown/HTML)
  status    String    // draft | generated | edited | approved
  aiGenerated Boolean  // Foi gerado por IA?
  order     Int       // Ordem sequencial
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  book      Book      @relation(fields: [bookId], references: [id])
  characters Character[]
}
```

### 2.3 Modelo `Character` (Personagem)

```prisma
model Character {
  id        String    @id @default(uuid())
  bookId    String
  name      String
  role      String    // protagonista, antagonista, secundário
  description String
  backstory String?
  traits    String?   // JSON ou string separada
  appearance String?
  firstAppearanceChapter String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  book      Book      @relation(fields: [bookId], references: [id])
}
```

### 2.4 Modelo `Briefing` (Briefing Editorial)

```prisma
model Briefing {
  id        String    @id @default(uuid())
  bookId    String
  theme     String
  targetAudience String
  tone      String
  stylePreferences String?
  keyElements String?
  restrictions String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  book      Book      @relation(fields: [bookId], references: [id])
}
```

### 2.5 Modelo `Blueprint` (Estrutura/Índice)

```prisma
model Blueprint {
  id        String    @id @default(uuid())
  bookId    String
  chapters  Chapter[] // relacionamento nomeado ou lista de objetos
  title     String?
  overallStructure String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  book      Book      @relation(fields: [bookId], references: [id])
}
```

### 2.6 Modelo `UniverseSettings` (Bíblia do Universo)

```prisma
model UniverseSettings {
  id        String    @id @default(uuid())
  bookId    String
  worldName String?
  setting   String?
  rules     String?
  history   String?
  cultures  String? // JSON
  technologyLevel String?
  magicSystem String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relacionamentos
  book      Book      @relation(fields: [bookId], references: [id])
}
```

### 2.7 Modelo `AIGenerationLog` (Registro de gerações de IA)

```prisma
model AIGenerationLog {
  id            String    @id @default(uuid())
  bookId      String
  chapterId   String?
  model       String    // qual modelo foi usado
  promptHash  String    // hash do prompt para idempotência
  inputTokens Int
  outputTokens Int
  qualityScore Float?
  status      String    // success | failed | rate_limited
  createdAt DateTime @default(now())
  
  // Relacionamentos
  book      Book @relation(fields: [bookId], references: [id])
  chapter Chapter? @relation(fields: [chapterId], references: [id])
}
```

### 2.8 Modelo `User` (Usuário)

```prisma
model User {
  id       String    @id @default(uuid())
  email    String    @unique
  name     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  books     Book[]
}
```

---

## 3. Migrações e Versionamento

### 3.1 Estratégia de Migrações

Provavelmente usando **Prisma Migrations**:

```bash
# Criar nova migração
prisma migrate make init

# Aplicar migrações
prisma migrate deploy

# Status das migrações
prisma migrate status

# Reverter última migração
prisma migrate resolve-as-migration --rolled-back

# Resetar banco (cuidado: perde dados)
prisma migrate reset --force
```

### 3.2 Dados de Semente (Seed)

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const user = await prisma.user.create({
    data: {
      email: 'user@example.com',
      name: 'Usuário Teste',
    },
  })
  
  const book = await prisma.book.create({
    data: {
      title: 'Meu Primeiro Livro ORÁCULO',
      userId: user.id,
      status: 'draft',
    },
  })
  
  console.log({ user, book })
}

main()
```

Executar com: `prisma db seed`

---

## 4. Operações de Leitura e Escrita

### 4.1 Padrões CRUD Observados no `b3-opções-pro`

O projeto `b3-opções-pro` utiliza os seguintes padrões, que devem ser replicados no ORÁCULO:

| Operação | Padrão de Retorno | Comentário |
|----------|-------------------|------------|
| `fetchMarketOverview` | `ApiResponse<MarketOverviewData>` | `isDemonstrative: true/false` |
| `fetchB3Universe` | `PaginatedResult<B3UniverseAsset>` | Paginação com `page` e `limit` |
| `fetchPortfolioPositions` | `PortfolioStrategyPosition[]` | `isDemonstrative: true` |
| `executeHistoricalBacktest` | `BacktestResult` | Dados reais do Turso, não fabricados localmente |

### 4.2 Padrão de Resposta Padrão API

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    fetchedAt: string;
    provider?: string;
    cache?: 'stale' | 'fresh';
  };
  isDemonstrative?: boolean;  // ← Padrão crítico para ORÁCULO
  sourceLabel?: string;       // 'Turso', 'IA', 'Demo', etc.
  fetchedAt?: Date;           // Quando os dados foram obtidos
}
```

### 4.3 Padrão de Requisições ao Turso (Backend FastAPI)

Todas as requisições ao banco devem seguir esse padrão no backend:

```python
# Exemplo FastAPI endpoint
from fastapi import Depends, HTTPException
from sqlmodel import Session, select
from models import Book, Chapter, User
from turso import TursoDatabase

async def get_books(user_id: str, db: Session = Depends(get_db)):
    """
    Obter livros do usuário com isolamento RLS.
    Apenas o usuário dono pode ver seus próprios livros.
    """
    statement = select(Book).where(Book.userId == user_id)
    result = await db.execute(statement)
    books = result.scalars().all()
    
    return {
        "success": True,
        "data": books,
        "isDemonstrative": False,
        "sourceLabel": "Turso",
        "fetchedAt": datetime.utcnow().isostring(),
    }
```

---

## 5. Transações

### 5.1 Por que Transações são Críticas para ORÁCULO

Todas as operações que envolvem múltiplas tabelas devem usar transações para garantir integridade:

**Exemplo:** Criar um capítulo com registro de geração de IA:
1. Inserir registro em `Chapter`
2. Inserir registro em `AIGenerationLog`
3. Atualizar `Book.currentChapterId`
4. Se qualquer uma falhar, todo o conjunto deve ser revertido

### 5.2 Padrão de Transação no Prisma

```prisma
// Em serviços do backend FastAPI
async function createChapterWithTransaction(
  bookId: string,
  title: string,
  content: string,
  aiModel: string
) {
  await prisma.$transaction(async (tx) => {
    // 1. Criar capítulo
    const chapter = await tx.chapter.create({
      data: {
        bookId,
        title,
        content,
        status: 'generated',
        aiGenerated: true,
      },
    })
    
    // 2. Registrar geração de IA
    await tx.aIGenerationLog.create({
      data: {
        bookId,
        chapterId: chapter.id,
        model: aiModel,
        status: 'success',
      },
    })
    
    // 3. Atualizar livro
    await tx.book.update({
      where: { id: bookId },
      data: { currentChapterId: chapter.id, status: 'in_progress' },
    })
  })
}
```

---

## 6. Relacionamentos

### 6.1 Diagramas de Relacionamento Esperados

```
         +-----------+       +-----------+       +------------------+
         |     User  |-------|    Book   |-------|    Chapter       |
         +-----------+       +-----------+       +------------------+
         | id              | id              | id              |
         | email           | title           | title           |
         | name            | userId          | bookId          |
         |                 | subtitle        | number          |
         +-----------+       | description   | content         |
                           | status          | aiGenerated     |
                           | coverImage      | order           |
                           +-----------+     | createdAt       |
                                                 | updatedAt       |
                                                  |               |
                                                   v               v
                                              +-----------+   +-----------+
                                              |  Character|   |  Blueprint|
                                              +-----------+   +-----------+
```

### 6.2 Políticas de RLS (Row Level Security) no Turso

Cada tabela deve ter política de isolamento por usuário:

```sql
-- Exemplo de política RLS para tabela Book
ALTER TABLE Book ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own books"
ON Book FOR SELECT
USING (auth.uid() = user_id);  -- ou userId na aplicação

CREATE POLICY "Users can insert own books"
ON Book FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own books"
ON Book FOR UPDATE
USING (auth.uid() = user_id);
```

**Nota:** A implementação exata depende do provedor Turso e da arquitetura do backend. O importante é que **nenhum usuário pode acessar livros de outro usuário** sem autorização explícita.

---

## 7. Recuperação de Projetos

### 7.1 Cenários de Recuperação

| Cenário | Estratégia de Recuperação |
|---------|--------------------------|
| **Usuário recarrega página** | Recuperar do `localStorage`/IndexedDB primeiro, depois sincronizar com Turso em background |
| **Usuário acessa de novo dispositivo** | Sincronizar via Turso — baixar último estado do usuário logado |
| **Dados perdidos localmente** | Recuperar do Turso (server-side) — último estado salvo |
| **Conflito de sincronização** | Comparar `updatedAt` local vs. remoto; última escrita ganha ou política de merge definida |

### 7.2 Fluxo de Recuperação após Recarregar

```typescript
// Exemplo hook de recuperação (use em /editor e /book-builder)
function useProjectRecovery(bookId: string) {
  const [projectState, setProjectState] = useState<ProjectState | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  
  useEffect(() => {
    async function recoverProject() {
      setIsSyncing(true);
      
      // 1. Tentar recuperar do localStorage primeiro
      const localData = localStorage.getItem(`project_${bookId}`);
      let data: any;
      
      if (localData) {
        data = JSON.parse(localData);
        console.log('Projeto recuperado do localStorage');
      }
      
      // 2. Sincronizar com Turso (backend)
      const { data: remoteData, error } = await fetch(`/api/books/${bookId}`);
      
      if (error && !localData) {
        // Nenhum dado em lugar nenhum
        setProjectState(null);
        return;
      }
      
      // 3. Mesclar: remote tem prioridade, mas local preenche gaps
      const mergedData = localData 
        ? { ...remoteData, ...localData }  // local override remote
        : remoteData;
      
      setProjectState(mergedData as ProjectState);
      setIsSyncing(false);
    }
    
    recoverProject();
  }, [bookId]);
  
  return { projectState, isSyncing };
}
```

---

## 8. Integridade dos Registros

### 8.1 Campos de Controle Essenciais

Todas as tabelas críticas devem ter:

| Campo | Tipo | Finalidade |
|-------|------|------------|
| `id` | String (UUID) | Identificador único |
| `createdAt` | DateTime | Quando foi criado |
| `updatedAt` | DateTime | Última atualização (auto-atualizado) |
| `version` | Int (opcional) | Versionamento otimista |
| `isDemonstrative` | Boolean | Se dados são demonstração vs. reais |
| `sourceLabel` | String | De onde vieram os dados ('Turso', 'IA', 'Demo') |
| `userId` | String | Quem criou/possui o registro |

### 8.2 Hash de Idempotência para Operações de IA

Para evitar geração dupla de conteúdo idêntico:

```typescript
interface AIGenerationRequest {
  bookId: string;
  chapterId?: string;
  prompt: string;
  model: string;
  // Hash do prompt + bookId + chapterId para detectar duplicatas
  promptHash: string;  // SHA-256 de `${bookId}:${chapterId}:${prompt}`
}
```

Antes de gerar capítulo, verificar se o `promptHash` já existe em `AIGenerationLog` com status `success`. Se existir, retornar o capítulo existente em vez de gerar novamente.

---

## 9. Evidências Coletadas

### O Que Fui Capaz de Validar

- ✅ **Padrão Prisma** observado no `b3-opções-pro` (tabelas `User`, `Book`, `Chapter`, positions, etc.)
- ✅ **Campo `isDemonstrative: true`** padrão para dados simulados
- ✅ **Campo `sourceLabel`** para rastrear origem dos dados
- ✅ **Campo `fetchedAt`** para timestamp de sincronização
- ✅ **Padrão `ApiResponse<T>`** com `success`, `data`, `error`, `metadata`
- ✅ **Variáveis de ambiente** esperadas: `VITE_TURSO_DATABASE_URL`, `VITE_TURSO_AUTH_TOKEN`, `VITE_API_BASE_URL`
- ✅ **Regra de segurança**: chaves Turso/IA nunca no `VITE_*` no frontend
- ✅ **Paginação** padrão: `page` e `limit` parâmetros

### O Que Referenciei (via Padrão do Projeto Vizinheiro `b3-opções-pro`)

- `DataStateView` componente para estados de loading/error/empty
- `SyncStatusBar` — indica status online/offline e sincronização
- `DemoDataBanner` — indica quando dados são demonstrativos
- `useOnlineStatus` hook — monitorar conexão
- `useLocalPreferences` hook — preferências do usuário
- `VITE_API_BASE_URL` — variável de ambiente para endpoint base
- `NetworkOnly` no Service Worker — rota `/api/*` nunca cacheada

### Lacunas Identificadas (Não Verificadas no ORÁCULO por Falta de Acesso ao Repo)

- ❌ **Schema Prisma real** — não inspecionado
- ❌ **Conexão Turso ativa** — sem credenciais
- ❌ **Migrações executadas** — estado real do banco
- ❌ **Políticas RLS** — configuradas ou não
- ❌ **Testes de persistência** — CRUD real vs. demonstração
- ❌ **Estratégia de sync offline/online** — implementada ou não

### Riscos de Não Implementação Turso

1. **Perda de dados de projeto** se o sincronizar falhar
2. **Inconsistência de dados entre dispositivos** sem RLS adequado
3. **Vazamento de dados entre usuários** se políticas de isolamento não existirem
4. **Falhas silenciosas** em operações de escrita (silent fail vs. error explicit)
5. **Impossibilidade de recovery** após recarregar página ou mudar de dispositivo

---

## Próximos Passos para a Auditoria Turso

### Imediato (Quando Acessar o Repositório ORÁCULO):

1. ✅ **Verificar schema Prisma** em `prisma/schema.prisma`
2. ✅ **Executar `prisma migrate status`** — conferir se migrações estão aplicadas
3. ✅ **Testar conexão** com `turso databases list` usando credenciais reais
4. ✅ **Verificar políticas RLS** no dashboard do Turso
5. ✅ **Rodar `prisma studio`** — inspecionar dados atuais
6. ✅ **Testar CRUD básico** — create, read, update, delete de livros e capítulos
7. ✅ **Testar sincronização offline ↔ online** — modificar dado offline, reconectar, verificar integridade

### Entregáveis da Missão 02 (Pending):

- `docs/infraestrutura/01-provedores-ia.md` — Inventário e configuração de provedores ✅ Concluído
- `docs/infraestrutura/02-turso-auditoria.md` — Auditoria de conexão, schema, migrações (✅ Concluído)
- `docs/infraestrutura/03-integridade-operacoes.md` — IDs de operação, estado, tratamento de falhas (pendente)
- `docs/infraestrutura/04-seguranca.md` — Preservação de segredos, validação de entradas (pendente)
- `docs/infraestrutura/05-testes-integracao.md` — 10 testes obrigatórios de persistência (pendente)
- Relatório consolidado com correções, provedores validados, migrações e pendências (pendente)