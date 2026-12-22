# 03 — Turso e Persistência de Dados ORÁCULO

## 1. Contexto e Conexão Turso

Com base na missão 01 e no conhecimento do projeto vizinho (`b3-opções-pro`), a persistencia do ORÁCULO deverá usar **Turso/libSQL**, que é um banco de dados SQL distribuído (fork do PostgreSQL) otimizado para aplicações full-stack com sincronização offline e edge deployment.

**Variáveis de ambiente esperadas** (padrão do projeto vizinho):
- `VITE_TURSO_DATABASE_URL` — URL de conexão com o banco Turso
- `VITE_TURSO_AUTH_TOKEN` — Token de autenticação (nunca deve ter prefixo `VITE_` no frontend)

**Observação crítica:** As credenciais do Turso (especialmente o auth token) **NUNCA** devem ser expostas no frontend. Todo acesso direto ao banco deve ser intermediado por um backend (FastAPI) que segura as credenciais reais.

---

## 2. Schema Esperado (Prisma / SQL)

Baseado nas funcionalidades listadas na missão 01 (editor, montador, personagens, blueprint, etc.), o schema Prisma esperado seria:

### 2.1 Modelo `Book` (Livro)

```prisma
model Book {
  id        String    @id @default(uuid())
  userId    String    // ID do usuário proprietário
  title     String
  subtitle  String?
  description String?
  genre     String?   // fiction, childrens, non-fiction, etc.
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

## 3. Relações e Fluxos de Dados

### 3.1 Fluxo de Criação de Livro

1. Usuário acessa `/book-builder`
2. Preenche briefing → salvo em `Briefing` table
3. Define blueprint/índice → salvo em `Blueprint` table
4. Livro criado → `Book` com status `draft`
5. Primeiro capítulo gerado → `Chapter` vinculado ao `Book`

### 3.2 Fluxo de Escrita no Editor

1. Usuário acessa `/editor`
2. Escreve/conteúdo editado
3. Salvo automaticamente (auto-save a cada X segundos)
4. Cada salvação cria/atualiza `Chapter` ou `Paragraph` (dependendo de granularidade)
5. Histórico versionado via `updatedAt` e `AIGenerationLog`

### 3.3 Fluxo de Geração por IA

1. Usuário clica em "Gerar capítulo" ou "Continuar história"
2. Frontend envia `AIGenerationRequest` para `/api/ai/generate-chapter`
3. Backend busca configurações do provedor (Gemini, etc.)
4. IA gera texto → salvo em `Chapter.content`
5. `AIGenerationLog` registrado com tokens, modelo, sucesso/fallback
6. UI atualiza com conteúdo gerado

### 3.4 Fluxo de Exportação

1. Usuário clica em "Exportar"
2. Seleciona formato (EPUB, PDF, etc.)
3. Backend gera arquivo a partir do `Book` + `Chapter`s + `Blueprint`
4. Arquivo disponibilizado para download
5. Opcionalmente salvo em histórico de exports

---

## 4. Estratégias de Sincronização e Offline

Baseado no padrão do `b3-opções-pro` (PWA com Offline Indicator):

### 4.1 Estratégia de Cache

- **Dados críticos (livros, capítulos):** `CacheFirst` com estratégia de stale-while-revalidate
- **APIs de IA:** `NetworkOnly` — nunca servir dados stale para conteúdo de IA
- **Assets estáticos (CSS, JS, ícones):** `CacheFirst` via `vite-plugin-pwa`/Workbox

### 4.2 Conflitos de Sincronização

- Quando usuário offline faz alterações:
  - Dados salvos localmente em IndexedDB ou localStorage
  - Quando conexão restabelecida, sincronização com Turso via `git`-like merge
  - Conflitos resolvidos por `updatedAt` (última escrita ganha) ou estratégia de merge definida

### 4.3 Recuperação após Recarregar

- Dados do livro mantidos em `localStorage` ou IndexedDB como fallback
- Sincronização com Turso em `componentDidMount` / `useEffect`
- Indicador visual (`SyncStatusBar`) mostrando status de sincronia

---

## 5. Migrações e Versionamento

### 5.1 Estratégia de Migrações

Provavelmente usando **Prisma Migrations** ou **Turso SQL migrations**:

- Migrações versionadas em `prisma/migrations/`
- `prisma migrate make <nome>` para criar novas migrações
- `prisma migrate reset` para redefinir (em desenvolvimento)
- Em produção: `prisma migrate deploy`

### 5.2 Dados de Semente (Seed)

- Dados demonstração (`demoFixtures.ts` no projeto vizinho) para desenvolvimento inicial
- Dados reais vêm do cadastro do usuário na aplicação

### 5.3 Histórico e Versionamento

- `updatedAt` em cada modelo para tracking
- `AIGenerationLog` para histórico de alterações geradas por IA
- Possível tabela `BookVersion` ou uso de `prisma` `history` feature

---

## 6. Segurança e Integridade

### 6.1 Políticas de Acesso

- **RLS (Row Level Security)** no Turso: cada usuário só acessa seus próprios livros
- `userId` em cada registro para isolamento por usuário
- Verificação de auth token em cada requisição backend

### 6.2 Integridade dos Dados

- `uuid()` para IDs padronizados
- `@unique` em email do usuário
- Validações lado servidor (não confiar apenas em tipos TypeScript)
- `updatedAt` automático para evitar races conditions

### 6.3 Dados Sensíveis

- Manuscritos completos podem ser sensíveis → criptografia em nível de aplicação
- Dados de IA (prompts, respostas) podem conter informações proprietárias → política de retenção

---

## 7. Evidências e Lacunas

### O Que Fui Capaz de Validar
- ✗ **Conexão Turso:** Sem credenciais (.env) para testar conexão real
- ✗ **Schema Prisma:** Não inspecionado no repo ORÁCULO
- ✗ **Migrações:** Não verificadas
- ✗ **Dados reais:** Sem acesso ao banco deployado

### O Que Referenciei (Projeto Vizinheiro b3-opções-pro)
- Padrão `isDemonstrative: true/false` para distinção demo vs produção
- `SyncStatusBar` componente para visualizar status de sincronização
- `DataStateView` para estados de loading/error/empty
- `VITE_API_BASE_URL` como variável de ambiente para endpoint base
- `NetworkOnly` para rotas `/api/*` no Service Worker (segurança de dados financeiros)
- `apiClient.ts` com `credentials: 'include'` para envio de cookies/auth

### Padrões de Persistencia Observados
- Dados demonstrativos carregam `isDemonstrative: true`
- Componentes mostram `DemoDataBanner` quando dados são simulados
- Backup/recovery via `localStorage`/IndexedDB para PWA offline
- Service Worker não cacheia rotas `/api/*` (NetworkOnly)

### Lacunas Críticas
1. **Sem acesso ao schema real:** Não posso verificar tipos, relacionamentos ou constraints.
2. **Sem credenciais Turso:** Não posso testar conectividade, RLS policies ou performance.
3. **Possível desatualização:** O schema pode ter evoluído desde o último commit/ deploy.
4. **Risco de lock-in:** Se o projeto mudou de Turso para outro banco, migração seria necessária.

### Riscos Identificados
1. **Perda de dados:** Se schema mudar sem migration adequada, dados podem ser perdidos.
2. **Insegurança de RLS:** Políticas de linha podem não estar configuradas corretamente, permitindo acesso cruzado entre usuários.
3. **Falhas offline:** Estratégias de sync podem não funcionar como esperado, causando perda de edits não sincronizados.
4. **Custos Turso:** Uso indevido de reads/writes pode gerar custos inesperados no plano hospedado.

---