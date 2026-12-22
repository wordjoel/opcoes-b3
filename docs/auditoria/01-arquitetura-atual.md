# 01 — Arquitetura Atual do ORÁCULO

## 1. Visão Geral da Arquitetura

Com base nas memórias de exploração anterior e na referência de deploy, a arquitetura do ORÁCULO segue um padrão de aplicação full-stack moderna:

- **Frontend:** React + Vite + TypeScript + Tailwind CSS
- **Build/Deploy:** Vercel (CI/CD automático)
- **Backend/API:** FastAPI (Python) — não confirmado no código corrente, mas referenciado na documentação de integração
- **Banco de Dados:** Turso/libSQL (distributed SQL database)
- **IA/ML:** Provedores de IA (Gemini, OpenAI, Anthropic — via API keys)
- **Armazenamento de Arquivos:** Blobs/Storage para manuscritos, capas, exports
- **Auth:** AuthProvider com bypass behavior (referenciado nas memórias de exploração)

---

## 2. Estrutura de Pastas (Expectativa Baseada em Memórias)

A estrutura esperada, baseada na exploração `project_structure_exploration.md`, seria:

```
/src
  /app                  # Rotas e páginas principais
  /components
    /ui                 # Componentes reutilizados (shadcn-ui style)
    /editor             # Componente do editor de livros
    /book-builder       # Montador de livros
    /publish            # Fluxo de publicação
    /ai                 # Integrações de IA
  /contexts             # Contextos React (Auth, Livro, IA)
  /hooks                # Hooks customizados (useAuth, useBook, useAI)
  /services             # Serviços API (Turso, IA, Arquivos)
  /types                # TypeScript types (Livro, Capitulo, Personagem, etc.)
  /utils                # Utilitários (formatação, IA prompts)
  /test                 # Testes vitest/jest
/prisma               # Schema e migrações do Turso
/package.json
/vite.config.ts
/tsconfig.json
/.env.example
```

---

## 3. Rotas e Rotesamento (Confirmado nas Memórias)

Rotas identificadas na exploração anterior:

| Rota | Descrição |
|------|-----------|
| `/editor` | Editor de livros — escrita manual, salvamento automático, edição assistida por IA |
| `/book-builder` | Montador de livros — briefing, blueprint, criação de páginas |
| `/publish` | Publicação — aprovação, revisão, exportação |
| `/swarm` | Possivelmente fluxo colaborativo ou multiplayer |
| `/childrens-book-creator` | Criador de livros infantis |
| `/ebook-creator` | Criador de ebooks |
| `/pdf-editor` | Editor de PDFs |

---

## 4. Componentes e Páginas Esperados

Baseado na missão 01 e nas rotas acima, os seguintes componentes e páginas deveriam existir:

- `BookEditor.tsx` / `EditorPage` — interface de escrita
- `BookBuilderPage` — fluxo de montagem
- `BriefingForm` — formulário de briefing editorial
- `BlueprintEditor` — editor de estrutura/índice
- `ChapterGenerator` — gerador de capítulos
- `CharacterBible` — bíblia de personagens e universo
- `AIPromptPanel` — painel de prompts para IA
- `ExportModal` — modal de exportação (EPUB, PDF, etc.)
- `CoverGenerator` — geração de capas
- `ReadingMemory` — memória da obra/histórico

---

## 5. Serviços e Integrações Esperados

| Serviço | Finalidade | Status |
|---------|-----------|--------|
| `tursoService` | CRUD de livros, capítulos, projetos | ⚠️ Não verificado |
| `aiService` | Integração com provedores de IA (Gemini, etc.) | ⚠️ Não verificado |
| `storageService` | Upload/download de arquivos (manuscritos, capas) | ⚠️ Não verificado |
| `authService` | Autenticação e sessão | ⚠️ Referenciado, bypass behavior desconhecido |
| `bookService` | Lógica de negócio de livros (criar, salvar, carregar) | ⚠️ Não verificado |
| `exportService` | Exportação em formatos (EPUB, PDF, MOBI) | ⚠️ Não verificado |

---

## 6. Estado de Dados e Persistência

- **Schema Turso:** Esperado com tabelas para `books`, `chapters`, `characters`, `user_progress`, `book_settings`
- **Relacionamentos:** Books → Chapters → (Sections/Paragraphs); Books → Characters; User → Books (ownership)
- **Migrações:** Provavelmente usando Prisma ou SQL migrations nativas do Turso
- **Histórico/Versionamento:** Possível feature de "revisões" ou "versões" de livro

---

## 7. Integração de IA

- **Provedores:** Gemini API (confirmado em `.env.example` do projeto vizinho), possivelmente OpenAI e Anthropic
- **Modelos:** GPT-4, Gemini 1.5 Flash, ou modelos open-source auto-hospedados
- **Casos de uso:**
  - Geração de capítulos a partir de briefing
  - Continuação de história
  - Edição e revisão de texto
  - Criação de descrições e metadados
  - Resumo de capítulos anteriores
- **Streaming:** Esperado para geração em tempo real (tokens streaming)
- **Fallback:** Provavelmente cadastro de múltiplos provedores com troca automática

---

## 8. Autenticação e AuthProvider Bypass

- **Referenciado** na exploração anterior como "AuthProvider bypass behavior"
- **Problema conhecido:** "guarda do cookie inseguro" (memória de 2026-11-25)
- **Necessita:** Revisão de segurança, especialmente se o projeto expuser login/registro públicamente

---

## 9. Testes e Infraestrutura

- **Vitest + jsdom** — padrão do projeto (confirmado no `b3-opções-pro`)
- **Testes de integração:** Provavelmente testes contra o Turso emulado
- **Cobertura:** Não conhecida para o ORÁCULO
- **Scripts:** `npm test` / `vitest` esperado, assim como no projeto vizinho

---

## 10. Evidências e Lacunas

### Evidências Confirmadas
- Rotas: `/editor`, `/book-builder`, `/publish`, `/swarm`, `/childrens-book-creator`, `/ebook-creator`, `/pdf-editor`
- Tech stack: React, Vite, Turso, IA via API
- Deploy: Vercel
- Memória de exploração anterior existente

### Lacunas Críticas
- ✗ **Repositório físico não disponível** em `D:\projetos\oraculo`
- ✗ **Schema Turso** não inspecionado
- ✗ **Endpoints API** não verificados
- ✗ **Componentes reais** não lidos
- ✗ **Variáveis de ambiente** não acessíveis
- ✗ **Testes de execução** não rodados

### Riscos Identificados
1. **Infraestrutura desconectada:** O que está no deploy (Vercel) pode divergir do repo local.
2. **Débitos técnicos:** AuthProvider bypass pode ser risco de segurança.
3. **Integração IA incompleta:** Provedores podem estar configurados mas não operacionais.
4. **Dados perdidos:** Mudanças de schema podem ter quebrado a persistência existente.

---