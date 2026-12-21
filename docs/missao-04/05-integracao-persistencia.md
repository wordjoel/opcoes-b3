# 05 — Integração e Persistência

## 1. Visão Geral

Este documento descreve a arquitetura de integração e persistência necessária para a Missão 04, conectando o frontend React do `b3-opções-pro` aos serviços de IA (Gemini) e persistência (Turso/libSQL), conforme documentado em `docs/infraestrutura/` e `docs/motor-editorial/`.

## 2. Arquitetura de Integração

### 1. Visão Geral do Fluxo de Dados

```mermaid
flowchart TD
    subgraph Frontend (React + Vite)
        A[Componentes UI] -->|requisições| B[apiClient.ts]
        B -->|com credentials| C[Serviços API]
        B -->|modo demonstrativo| D[Dados locais/mock]
    end
    
    subgraph Backend/Integração (Node/FastAPI conceptual)
        C -->|requisições reais| E[Turso/libSQL Database]
        C -->|requisições IA| F[Provedor Gemini API]
    end
    
    style Frontend fill:#e3f2fd,stroke:#1565c0,stroke-width:2px
    style Backend fill:#e8f5e9,stroke:#2e7d32,stroke-width:2px
```

### 2. Camadas de Integração

#### 2.1 Camada 1: apiClient.ts (Já Existente)
O `src/services/apiClient.ts` já fornece a base:

- **Configuração:** `VITE_API_BASE_URL` (opcional)
- **Modo:** `demonstrative` (padrão) ou `api` (quando URL configurada)
- **Autenticação:** `setAuthSession()` / `getAuthSession()` com `accessToken`
- **Headers:** `Authorization: Bearer <token>` automático quando token presente
- **Timeout:** 12000ms configurável
- **Resposta padrão:** `ApiResponse<T>` com `isDemonstrative`, `sourceLabel`, `fetchedAt`

**Limitações atuais:**
- Quando `VITE_API_BASE_URL` está vazia ou vazia → todas as retornam `isDemonstrative: true`
- Nenhuma integração específica com Turso ou IA — lógica genérica apenas

#### 2.2 Camada 2: Novos Serviços (A Implementar)

**`src/services/iaService.ts`** — Nova arquivo a criar:

```typescript
// Exemplo de estrutura esperada
export interface IAServiceConfig {
  provider: 'gemini' | 'openai' | 'anthropic';
  model: string; // ex: 'gemini-1.5-flash'
  temperature: number;
  maxTokens: number;
}

export interface ConteudoGerado {
  id: string;
  capituloId: string;
  titulo: string;
  conteudo: string;
  palavras: number;
  geradoEm: Date;
  modeloIA: string;
  promptHash: string;
  fidelidadeAoBriefing: number;
  conectividade: 'continuada' | 'quebrada' | 'nova_linha';
}

export async function generateChapter(
  prompt: string,
  config?: IAServiceConfig
): Promise<ConteudoGerado> { /* ... */ }

export async function analyzeRevision(
  conteudoId: string
): Promise<ResultadoRevisao> { /* ... */ }
```

**`src/services/tursoService.ts`** — Novo arquivo a criar:

```typescript
export interface BriefingData {
  id: string;
  titulo: string;
  autor: string;
  genero: string;
  // ... outros campos
}

export interface ChapterData {
  id: string;
  numero: number;
  titulo: string;
  conteudo: string;
  status: 'rascunho' | 'gerado' | 'aprovado';
  palavras: number;
  atualizadoEm: Date;
}

export class TursoService {
  private config: {
    databaseUrl: string;
    authToken: string;
  };
  
  constructor(config: {
    databaseUrl: string;
    authToken: string;
  }) {
    this.config = config;
  }
  
  async connect(): Promise<boolean> { /* ... */ }
  async saveBriefing(briefing: BriefingData): Promise<ApiResponse<boolean>> { /* ... */ }
  async saveChapter(chapterId: string, chapterData: ChapterData): Promise<ApiResponse<boolean>> { /* ... */ }
  async getChapter(chapterId: string): Promise<ApiResponse<ChapterData>> { /* ... */ }
  async updateChapterStatus(chapterId: string, status: string): Promise<ApiResponse<boolean>> { /* ... */ }
  async getProgressoProducao(): Promise<ApiResponse<ProgressoProducao>> { /* ... */ }
}
```

#### 2.2 Camada 3: Integração no apiClient

O `apiClient.ts` precisa ser estendido para reconhecer e rotear chamadas para os novos serviços:

```typescript
// Exemplo de extensão no apiClient.ts
export async function iaGenerateChapter(
  prompt: string,
  config?: IAServiceConfig
): Promise<ConteudoGerado> {
  const configIA = { ...IAServiceConfig, ...config };
  
  if (!currentConfig.baseUrl || currentConfig.mode === 'demonstrative') {
    // Modo demonstrativo: retornar estrutura simulada
    return {
      id: `gen-demo-${Date.now()}`,
      capituloId: '',
      titulo: 'Rascunho',
      conteudo: 'Conteúdo demonstrativo - IA não configurada. Configure GEMINI_API_URL para gerar conteúdo real.',
      palavras: 0,
      geradoEm: new Date(),
      modeloIA: configIA?.model || 'gemini-1.5-flash',
      promptHash: '',
      fidelidadeAoBriefing: 0,
      conectividade: 'nova_linha'
    };
  }
  
  // Modo real: chamar backend ou provedor diretamente
  // ... implementação futura
  return null;
}
```

## 3. Configuração de Credenciais

### 3.1 .env Requirements

O arquivo `.env` deve conter as seguintes variáveis (baseado em `.env.example` e requisitos novos):

```
# Variáveis já existentes (do b3-opções-pro)
VITE_API_BASE_URL="https://api.seusite.com"  # Opcional, para modo backend conectado
APP_URL="https://seu-dominio.com"  # Injeção automática pelo AI Studio

# Novas variáveis para ORÁCULO (Missão 04)
VITE_TURSO_DATABASE_URL="libsql://minha-base.turso.io/dbminha"  # Crítico
VITE_TURSO_AUTH_TOKEN="sua-chave-secreta-aqui"  # Crítico - NUNCA no VITE_ prefix pattern para uso direto, usado pelo backend

# GEMINI_API_KEY é injetado automaticamente pelo AI Studio em runtime
# Mas também pode ser definido explicitamente:
GEMINI_API_KEY="SUA_CHAVE_AQUI"  # Para uso direto quando necessário
```

**Regra de Segurança (já estabelecida):**
> "Tokens do Turso, chaves de provedores de IA e chaves privadas de corretoras/feeds **NUNCA** devem receber prefixo `VITE_` em chamadas diretas no navegador. Todas as chamadas autenticadas devem ser intermediadas pelo backend."

**Implementação prática:**
- `VITE_TURSO_AUTH_TOKEN` nunca deve ser usado diretamente no frontend
- Todo acesso ao Turso deve ser através de `src/services/tursoService.ts` no backend (FastAPI) ou via endpoint protegido
- O frontend apenas chama `POST /api/briefing`, `POST /api/blueprint`, etc.

### 3.2 Injeção Automática do Gemini (AI Studio)

Baseado no `b3-opções-pro` e `.env.example`:

```typescript
// src/services/config.ts (exemplo de padrão)
export function getGeminiApiKey(): string {
  // O AI Studio injeta automaticamente em tempo de execução
  // Se estiver em modo desenvolvimento sem AI Studio:
  const key = import.meta.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') {
    return ''; // Retornar vazio — operação será marcada como isDemonstrative
  }
  return key;
}
```

## 4. Fluxos de Trabalho

### 4.1 Fluxo: Criar Novo Livro

```mermaid
sequenceDiagram
    participant U as Usuário
    participant FE as Frontend (React)
    participant BE as Backend/FastAPI
    participant TS as Turso Database
    participant IA as Provedor IA (Gemini)
    
    U->>FE: Acessa /book-builder, preenche BriefingForm
    FE->>FE: POST /api/briefing → salva BriefingData no Turso
    FE->>FE: Gera Blueprint via IA (Etapa 3 do fluxo editorial)
    FE->>BE: POST /api/blueprint → salva Blueprint no Turso
    BE->>TS: Persistir dados estruturados
    BE->>IA: Solicitar geração de índice/estrutura
    IA-->>BE: Retornar conceito central, sinopse, índice
    BE->>TS: Salvar Blueprint completo
    U->>FE: Clica em "Planejar Capítulos"
    FE->>FE: Exibe índice + formulário de planejamento por capítulo
    U->>FE: Preenche planejamento de cada capítulo
    FE->>BE: POST /api/planejamento/:numero → salva PlanejamentoCapitulo
    BE->>TS: Persistir planejamento de cada capítulo
    U->>FE: Clica em "Gerar Livro Completo"
    FE->>BE: POST /api/produao/iniciar → inicia pipeline assíncrono
    BE->>IA: Para cada capítulo: gerar conteúdo via Gemini
    IA-->>BE: Retornar ConteudoGerado (com fidelidade, conectividade)
    BE->>TS: Salvar cada ConteudoGerado (capítulo por capítulo)
    BE->>FE: Retornar ProgressoProducao (percentual, status)
    FE->>U: Exibir progresso, aprovar/revisar capítulos
```

### 4.3 Fluxo: Recuperar Obra Após Reinicialização

```mermaid
sequenceDiagram
    participant U as Usuário
    participant FE as Frontend (React)
    participant TS as Turso Database
    
    U->>FE: Reabre aplicação após fechar navegador
    FE->>TS: GET /api/producao/progresso/:livroId
    TS->>FE: Retorna ProgressoProducao com dados persistidos
    FE->>U: Restaura interface com dados salvos:
    --> Briefing preenchido
    --> Blueprint com índice completo
    --> Capítulos com conteúdo e aprovação
    --> Status de progresso (ex: 70% concluído)
```

## 5. Persistência de Dados Críticos

### 5.1 Dados Que Precisam de Persistência

| Dado | Tabela/Collection | Chave Primária | Relações Importantes |
|------|------------------|----------------|----------------------|
| Briefing | `briefings` table | `id` (UUID) | Referenciado por `Blueprint.briefingId` |
| Blueprint | `blueprints` table | `id` (UUID) | Referência `briefingId`, contém `indice.capitulos[]` |
| Planejamento de Capítulo | `chapter_plannings` table | `id` (UUID) | Referência `chapterId`, contém `numero`, `objetivo`, `argumentos` |
| Conteúdo Gerado | `generated_contents` table | `id` (UUID) | Referência `chapterId`, contém `palavras`, `modeloIA`, `fidelidadeAoBriefing` |
| Aprovações | `approvals` table | `id` (UUID) | Referência `chapterId` e `conteudoId`, contém `aprovadoEm`, `aprovadoPor`, `versaoCapitulo` |
| Progresso da Produção | `producao_progresso` table | `id` (UUID) | `percentual`, `capitulosTotal`, `capitulosConcluidos`, `palavrasTotais`, `estadoAtual` |

### 5.2 Idempotência

Todas as operações de escrita devem ser **idempotentes** quando possível:

- **Exemplo:** Gerar capítulo com mesmo prompt + mesmos parâmetros deve produzir mesmo resultado (ou ser detectado como duplicata)
- **Hash de prompt:** `promptHash: SHA256(prompt)` usado para detectar duplicatas antes de gerar
- **Versionamento:** `versaoCapitulo` incrementado a cada gravação bem-sucedida
- **Histórico:** `historicoGeracoes: Array<{versao number, data Date, observacoes string}>`

### 5.3 Tratamento de Conflitos

Quando duas tentaivas de escrita ocorrem simultâneas:

1. **Última escrita ganha:** Se dois usuários editarem o mesmo capítulo ao mesmo tempo, o salvo em último tempo sobreescreve
2. **Notificação de conflito:** Sistema exibe aviso: "Este capítulo foi modificado por outro usuário. Recarregue a página e re-aplique suas alterações."
3. **Merge automático:** Se possível, mesclar alterações não conflitos (ex: duas adições de parágrafos diferentes)

## 6. Segurança e Dados Sensíveis

### 5.1 Dados Que NUNCA Devem Ser Logrados

- `GEMINI_API_KEY` ou qualquer chave de API em formato legível
- Conteúdo completo de capítulos em logs de depuração (use hash: `sha256(conteudo)[:8]`)
- `userId` em logs acessíveis publicamente
- `prompt` completo em logs de performance (use primeiros/últimos 20 caracteres apenas)

### 5.2 Sanitização antes de Persistir

Antes de salvar conteúdo gerado pelo IA no Turso:

```typescript
function sanitizeContent(content: string): string {
  // Remover HTML tags perigosas
  const clean = content
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
  // Remover sequences perigosas
  .replace(/\\x00|\x1b|\x08/g, '')
  // Normalizar quebras de linha
  .replace(/\r\n/g, '\n')
  return clean
}
```

## 6. Migrações e Versionamento

### 6.1 Schema Prisma Example (Conceptual)

```prisma
// prisma/schema.prisma
generator client = "prisma-client-js"

datasource db {
  provider  = "turbo"
  url       = env("DATABASE_URL")
}

// Modelos para ORÁCULO
model Briefing {
  id        String    @id @default(uuid())
  userId    String
  titulo    String
  genero    String
  criadoEm  DateTime @default(now())
  atualizadoEm DateTime @updatedAt
  status    String    // rascunho, concluido, em_diagnostico
  
  user      User      @relation(fields: [userId], references: [id])
}

model Blueprint {
  id        String    @id @default(uuid())
  briefingId String
  conceitoCentral String
  indice     Json       // JSON com estrutura de índice
  criadoEm  DateTime @default(now__)
  atualizadoEm DateTime @updatedAt
  
  briefing  Briefing @relation(fields: [briefingId], references: [id])
}

model Chapter {
  id        String    @id @default(uuid())
  briefingId String
  numero    Int
  titulo    String
  conteudo  String? // Markdown
  status    String    // rascunho, gerado, aprovado
  palavras  Int       // contagem real
  criadoEm  DateTime @default(now__)
  atualizadoEm DateTime @updatedAt
  
  briefing  Briefing @relation(fields: [briefingId], references: [id])
}

model Approval {
  id        String    @id @default(uuid++)
  chapterId String
  conteudoId String
  aprovadoEm DateTime @default(now__)
  aprovadoPor String
  versaoCapitulo Int
  observacoes String?
}
```

### 6.2 Migrações Incrementais

- `001_initial_schema.py` — Criação dos 5 modelos básicos (Briefing, Blueprint, Chapter, Approval, Progresso)
- `002_add_fidelity.py` — Adiciona campo `fidelidadeAoBriefing` em `GeneratedContent`
- `003_add_progresso.py` — Adiciona tabela `ProgressoProducao` e campo `percentual`
- `004_add_RLS.py` — Adiciona políticas RLS por usuário em todas as tabelas

Todas as migrações devem ser **reversíveis** (up/down) para permitir rollbacks seguros.

## 7. Testes de Integração de Persistência

Os seguintes cenários devem ser cobertos pelos testes:

1. **Criar → Persistir → Recuperar:** Criar um briefing, capítulo, aprovação; recarregar página; verificar que todos os dados persistem.
2. **Modo Demonstrativo vs. Real:** Testar com `VITE_API_BASE_URL` vazio (modo demo) e configurado (modo real) — comportamentos devem diferenciar corretamente.
3. **Falha Graceful:** Simular falha de banco (derrubar conexão) — sistema deve falhar gracefully, exibir mensagem user-friendly, não quebrar UI.
4. **Concorrência:** Simular duas requisições simultâneas para mesmo recurso — garantir consistência ou tratamento adequado de conflitos.
5. **Recuperação após Exclusão Acidental:** Excluir registro via interface; verificar se há histórico/versionamento para recuperação.

---