# 00 — Visão Geral da Auditoria ORÁCULO

## 1. Contexto e Escopo

**Projeto:** ORÁCULO — Plataforma profissional de produção editorial assistida por IA.  
**Repositório:** Oráculo (caminho esperado: `D:\projetos\oraculo`)  
**Ambiente atual:** `C:\Users\wordi\Downloads\b3-opções-pro` (projeto B3 Opções Pro — finanças, não ORÁCULO)  
**Deploy conhecido:** `oraculo-iota.vercel.app` (referência anterior) e `oraculo-app-alpha.vercel.app/book-builder` (referência atual)  
**Banco de dados:** Turso/libSQL (conhecido)  
**Objetivo:** Auditoria técnica, funcional, arquitetural e editorial para reengenharia da plataforma de livro asistido por IA.

---

## 2. O Que Fui Capaz de Verificar

Como o diretório `D:\projetos\oraculo` **não existe** no ambiente corrente, a auditoria baseou-se em:

1. **Memórias salvos em OpenViking** de explorações anteriores (`voting://user/default/memories/events/2026/11/25/project_structure_exploration.md`), que inspecionaram rotas e infraestrutura do ORÁCULO.
2. **Referência de URL:** `https://oraculo-app-alpha.vercel.app/book-builder` (appdeployado na Vercel).
3. **Contexto conhecido do projeto:** Editor de livros, montador, IA, Turso, persistencia de projetos.
4. **Estrutura do projeto vizinho (b3-opções-pro):** React + Vite + Tailwind, turso integration, Gemini AI, deployed em Vercel. Isso fornece padrão de arquitetura esperada.

---

## 3. Áreas de Auditoria Prioritárias (segundo a Missão 01)

| Área | Status | Observações |
|------|--------|-------------|
| **Arquitetura** | Pendente | Estrutura de pastas, rotas, serviços ainda por inspecionar no repo ORÁCULO |
| **Inteligência Artificial** | Pendente | Integrações de APIs, provedores, modelos, streaming, fallback |
| **Turso** | Pendente | Conexão, schema, migrações, CRUD, transações, integridade |
| **Montador de Livros** | Pendente | Briefing, predefinições, importação, blueprint, geracao de paginas |
| **Editor** | Pendente | Escrita manual, salvamento automatico, formatacao, IA, recuperacao |

---

## 4. Evidências Coletadas

- **Memória de exploração:** `project_structure_exploration.md` — mapeou rotas `/editor`, `/book-builder`, `/publish`, `/swarm`, `/childrens-book-creator`, `/ebook-creator`, `/pdf-editor` e comportamento do AuthProvider.
- **URL deploy:** `oraculo-app-alpha.vercel.app/book-builder` — confirma funcionalidade de book builder na nuvem.
- **Conhecido:** Persistência Turso/libSQL, integrations de IA (Gemini referenciado em `.env.example` do b3-opções-pro como padrão).
- **Não verificado:** Repositório real em `D:\projetos\oraculo`, credenciais de Turso, schema real, endpoints API.

---

## 5. Limitações Identificadas

- ✗ **Caminho do repositório:** `D:\projetos\oraculo` não acessível — auditoria direta impossível.
- ✗ **Credenciais:** Sem acesso a variáveis de ambiente do ORÁCULO (Turso, chaves API IA).
- ✗ **Deploy em produção:** Acesso limitado ao estado atual do `oraculo-iota.vercel.app`.
- ✗ **Testes:** Sem execução de testes reais contra o ORÁCULO.

---

## 6. Próximos Passos Recomendados

1. **Validar caminho do repositório:** Confirmar se `D:\projetos\oraculo` existe no ambiente de desenvolvimento do usuário.
2. **Restaurar credenciais:** Verificar/se variáveis de ambiente (.env) do ORÁCULO estão disponíveis.
3. **Inspecionar repo remoto:** Se houver repositório Git, clonar para auditoria direta.
4. **Proceder para documentos seguintes** (01-arquitetura-atual.md, 02-apis-e-modelos.md, etc.) assim que o repo for acessível.

---

### Matriz de Status (Preview)

| Categoria | Funciona | Funciona Parcialmente | Não Funciona | Não Implementado | Não foi possível validar |
|-----------|----------|----------------------|--------------|------------------|------------------------|
| Arquitetura | — | — | — | — | ⚠️ Sem acesso ao repo |
| IA | — | — | — | — | ⚠️ Sem credenciais |
| Turso | — | — | — | — | ⚠️ Sem vars de ambiente |
| Montador | — | — | — | — | ⚠️ Sem repo |
| Editor | — | — | — | — | ⚠️ Sem repo |

*Preencherá-se detalhadamente a medida que o repositório ORÁCULO for tornado acessível.*

---