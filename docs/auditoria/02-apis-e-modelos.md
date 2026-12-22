# 02 — APIs e Modelos do ORÁCULO

## 1. Endpoints API Esperados

Com base na missão 01 e na arquitetura esperada, os seguintes endpoints deveriam existir:

### 1.1 Endpoints de Livros (Books)

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| `GET` | `/api/books` | Listar livros do usuário | ✓ Bearer |
| `POST` | `/api/books` | Criar novo livro | ✓ Bearer |
| `GET` | `/api/books/:id` | Obter livro por ID | ✓ Bearer |
| `PUT` | `/api/books/:id` | Atualizar livro | ✓ Bearer |
| `DELETE` | `/api/books/:id` | Excluir livro | ✓ Bearer |
| `GET` | `/api/books/:id/chapters` | Listar capítulos do livro | ✓ Bearer |
| `POST` | `/api/books/:id/chapters` | Criar novo capítulo | ✓ Bearer |

### 1.2 Endpoints de Capítulo

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| `GET` | `/api/chapters/:id` | Obter capítulo | ✓ Bearer |
| `PUT` | `/api/chapters/:id` | Atualizar capítulo | ✓ Bearer |
| `POST` | `/api/chapters/:id/generate` | Gerar capítulo via IA | ✓ Bearer |

### 1.3 Endpoints de Briefing e Blueprint

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| `POST` | `/api/briefing` | Salvar briefing editorial | ✓ Bearer |
| `GET` | `/api/briefing/:bookId` | Obter briefing do livro | ✓ Bearer |
| `POST` | `/api/blueprint` | Salvar blueprint/índice | ✓ Bearer |
| `GET` | `/api/blueprint/:bookId` | Obter blueprint do livro | ✓ Bearer |

### 1.4 Endpoints de IA e Geração

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| `POST` | `/api/ai/generate-chapter` | Gerar capítulo com IA | ✓ Bearer |
| `POST` | `/api/ai/continue-story` | Continuar história | ✓ Bearer |
| `POST` | `/api/ai/edit-text` | Editar/rewrite de texto | ✓ Bearer |
| `POST` | `/api/ai/summarize` | Resumir capítulo/conteúdo | ✓ Bearer |
| `POST` | `/api/ai/create-cover` | Gerar capa via IA | ✓ Bearer |

### 1.5 Endpoints de Personagens e Universo

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| `POST` | `/api/characters` | Criar personagem | ✓ Bearer |
| `GET` | `/api/characters/:bookId` | Listar personagens do livro | ✓ Bearer |
| `POST` | `/api/characters/:id` | Atualizar personagem | ✓ Bearer |
| `POST` | `/api/universe` | Criar definição de universo | ✓ Bearer |

### 1.6 Endpoints de Exportação

| Método | Endpoint | Descrição | Autenticação |
|--------|----------|-----------|--------------|
| `GET` | `/api/export/:format/:id` | Gerar export (EPUB, PDF, etc.) | ✓ Bearer |
| `POST` | `/api/export` | Solicitar exportação personalizada | ✓ Bearer |

### 1.7 Endpoints de Autenticação e Session

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `POST` | `/api/auth/login` | Login de usuário |
| `POST` | `/api/auth/register` | Registro de novo usuário |
| `POST` | `/api/auth/session` | Atualizar sessão |
| `POST` | `/api/auth/logout` | Logout |

---

## 2. Modelos de Dados (TypeScript / Prisma)

Baseado na arquitetura esperada, os seguintes modelos deveriam existir:

### 2.1 Modelo `Book` (Livro)

```typescript
interface Book {
  id: string;           // UUID
  userId: string;       // ID do usuário dono
  title: string;        // Título do livro
  subtitle?: string;    // Subtítulo
  description?: string; // Descrição
  genre?: string;       // Gênero (fiction, non-fiction, childrens, etc.)
  status: 'draft' | 'in_progress' | 'ready_for_review' | 'published';
  coverImage?: string;  // URL ou path da capa
  currentChapter?: string; // ID do capítulo atual
  createdAt: Date;      // Data de criação
  updatedAt: Date;      // Última atualização
}
```

### 2.2 Modelo `Chapter` (Capítulo)

```typescript
interface Chapter {
  id: string;           // UUID
  bookId: string;       // ID do livro pai
  title: string;        // Título do capítulo
  number: number;       // Número do capítulo
  content: string;      // Conteúdo (Markdown ou HTML)
  order: number;        // Ordem na sequência
  status: 'draft' | 'generated' | 'edited' | 'approved';
  aiGenerated: boolean; // Se foi gerado por IA
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.3 Modelo `Briefing` (Pré-planejamento)

```typescript
interface Briefing {
  id: string;
  bookId: string;
  theme: string;        // Tema central
  targetAudience: string; // Público-alvo
  tone: string;         // Tom (formal, informal, inspirador, etc.)
  stylePreferences?: string; // Preferências de estilo
  keyElements?: string[]; // Elementos-chave obrigatórios
  restrictions?: string; // Restrições (tempo, extensão, etc.)
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.4 Modelo `Blueprint` (Estrutura/Índice)

```typescript
interface Blueprint {
  id: string;
  bookId: string;
  chapters: Array<{
    title: string;
    targetLength: number; // palavras ou páginas
    notes?: string;
    order: number;
  }>;
  overallStructure: string; // Descrição da estrutura geral
  genreConventions?: string; // Convenções do gênero
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.5 Modelo `Character` (Personagem)

```typescript
interface Character {
  id: string;
  bookId: string;
  name: string;
  role: string; // protagonista, antagonista, secundário, etc.
  description: string;
  backstory?: string;
  traits?: string[]; // Traços de personalidade
  appearance?: string;
  characterArc?: string; // Arco do personagem
  firstAppearanceChapter?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.6 Modelo `UniverseSettings` (Bíblia do Universo)

```typescript
interface UniverseSettings {
  id: string;
  bookId: string;
  worldName?: string;
  setting?: string; // descrição do mundo/cenário
  rules?: string; // Regras do universo (magia, tecnologia, etc.)
  history?: string; // História mundial/resumo
  cultures?: Array<{ name: string; description: string }>;
  technologyLevel?: string;
  magicSystem?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### 2.7 Modelo `AIGenerationRequest` (Requisição de IA)

```typescript
interface AIGenerationRequest {
  id: string;
  bookId: string;
  chapterId?: string; // Se for continuação de capítulo
  prompt: string; // Prompt estruturado
  model: string; // Nome do modelo (gpt-4, gemini-1.5-flash, etc.)
  temperature?: number;
  maxTokens?: number;
  styleGuidelines?: string;
  constraints?: string; // Restrições (extensão, tono, etc.)
  referenceText?: string; // Texto de referência para consistência
}
```

### 2.8 Modelo `AIGenerationResponse` (Resposta de IA)

```typescript
interface AIGenerationResponse {
  id: string;
  requestId: string;
  content: string; // Texto gerado
  model: string;
  tokensUsed: number;
  completionTime: number;
  qualityScore?: number; // Score interno de qualidade
  needsRevision: boolean;
  metadata?: {
    wordCount: number;
    characterCount: number;
    hasContinuityIssues: boolean;
  };
}
```

---

## 3. Contratos de Integração Frontend ↔ Backend

Baseado no padrão do projeto `b3-opções-pro`, os contratos deveriam seguir:

### 3.1 Formato de Resposta Padrão

Todos os endpoints deveriam retornar um contrato consistente:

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
}
```

### 3.2 Tratamento de Erros Padrão

- `401`: Token inválido/expire — redirect para login
- `403`: Usuário sem permissão para este recurso
- `404`: Recurso não encontrado
- `422`: Dados de entrada inválidos
- `500`: Erro interno do servidor — mensagem genérica ao usuário, log detalhado

### 3.3 Parâmetros de Query e Filtros

- `pagination`: `page`, `limit` (padrão: page=1, limit=20)
- `sort`: `field`, `direction` (ASC/DESC)
- `filter`: Campos de filtro opcionais (ex: `?genre=fiction&status=draft`)

---

## 4. Modelos de Requisição de IA

### 4.1 Prompt Structure for Chapter Generation

```typescript
interface ChapterPrompt {
  systemPrompt: string; // "Você é um escritor de ficção..." 
  userPrompt: string;   // Contexto específico + instruções
  format?: 'prose' | 'markdown' | 'scenario';
  continuityRequirements?: {
    rememberPreviousChapters: boolean;
    referenceCharacterTraits: string[];
    maintainTone: boolean;
    respectPlotPoints: string[];
  };
  outputConstraints?: {
    maxWords?: number;
    minWords?: number;
    requiredElements?: string[];
    prohibitedElements?: string[];
  };
}
```

---

## 5. Evidências e Validação

### O Que Fui Capaz de Validar
- ✗ **Endpoints API:** Não acessíveis sem credenciais do backend ORÁCULO
- ✗ **Schemas Prisma:** Não inspecionados
- ✗ **Modelos TypeScript:** Não encontrados no repo corrente
- ✗ **Respostas de API:** Não obtidas

### O Que Referenciei (via Projeto Vizinheiro b3-opções-pro)
- Padrão `ApiResponse<T>` em `src/services/contracts.ts`
- Uso de `isDemonstrative: true/false` para distinguir demo vs real
- `VITE_API_BASE_URL` como variável de ambiente central
- `apiRequest<T>(path, options)` como cliente HTTP genérico

### Padrões Observados no Projeto Vizinheiro
- Todos os serviços em `src/services/*` seguem padrão `fetch` + `apiClient`
- Componentes recebem `isDemonstrative` para mostrar/ocular dados de demonstração
- `SyncStatusBar` e `DataStateView` para estados de carregamento/erro
- `NetworkOnly` para rotas `/api/*` no Service Worker (segurança financeira/dados)

### Lacunas Críticas
1. **Sem acesso ao repo ORÁCULO:** Não posso verificar schemas reais, endpoints ou modelos.
2. **Sem credenciais:** Não posso testar integração com Turso ou provedores de IA.
3. **Possível divergência:** O deploy em Vercel pode ter rotas/structures diferentes do repo esperado.

---

## 6. Riscos e Preocupações

1. **Inconsistência de contratos:** Se o backend mudou de FastAPI para outro framework, os tipos TypeScript podem não bater mais.
2. **Quebra de schema:** Migrações do Turso não aplicadas podem causar erros de CRUD.
3. **Endpoint não documentado:** Novos endpoints podem não ter tipos TypeScript correspondentes.
4. **Autenticação fraca:** Referência a "AuthProvider bypass behavior" sugere possíveis falhas de segurança.

---