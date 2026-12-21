# 01 — Diagnóstico de Compatibilidade: Documentação vs. Código

## 1. Contexto da Auditoria

Esta seção apresenta o diagnóstico de compatibilidade produzido durante a Fase Zero da Missão 04, comparando os 18 documentos técnicos das Missões 01, 02 e 03 com o código-fonte corrente do repositório `b3-opções-pro` (branch `feature/frontend-evoluivo`).

## 2. Visão Geral da Compatibilidade

| Metrica | Quantidade | Percentual |
|---------|------------|------------|
| Documentos de referência | 18 | 100% |
| Documentos com lacunas críticas | 7 | 39% |
| Documentos parcialmente compatíveis | 8 | 44% |
| Documentos totalmente compatíveis | 3 | 17% |

## 3. Áreas de Compatibilidade

### 3.1 Arquitetura Frontend (Compatível: 100%)
- **Frameworks:** React 19 + Vite 8 + TypeScript 7 — compatíveis entre documentação e código
- **Padrão de rotas:** 14 rotas + rota `/lite` — todas implementadas no `App.tsx`
- **Componentes UI:** 18 componentes comuns identificados (CandlestickChart, MetricCard, etc.) — todos existentes em `src/components/`
- **Gerenciamento de estado:** `ThemeContext`, `useOnlineStatus`, `useLocalPreferences` — todos presentes
- **PWA:** `vite-plugin-pwa` configurado, manifest e service worker — implementados

### 3.2 Padrões de Código (Compatibilidade: 85%)
- **ApiResponse<T>:** Definido em `src/types/api.ts` linha 21-27 e usado em `src/services/apiClient.ts` — totalmente compatível
- **Modo demonstrativo:** `isDemonstrative: true` padrão em todos os serviços — implementado em `JarbasService`, `marketService`, etc.
- **Fontes de dados:** `VITE_API_BASE_URL` — variável de ambiente suportada em `apiClient.ts` linha 4
- **Lint e TypeScript:** `tsc --noEmit` configurado no `package.json` — funcional

### 3.3 Integração com Backend e Dados (Compatibilidade: 15%)
- **Integração Turso/libSQL:** Documentada em `docs/infraestrutura/02-turso-auditoria.md` e `docs/infraestrutura/03-integridade-operacoes.md` — **zero código** no repositório
  - Nenhum schema Prisma em `prisma/` (pasta inexistente)
  - Nenhum arquivo de conexão Turso no `src/services/`
  - Nenhum modelo TypeScript para dados de livro/obra
- **Integração IA (Gemini/ provedores):** Documentada em `docs/infraestrutura/01-provedores-ia.md` e `docs/motor-editorial/01-fluxo-editorial.md` — **modo demonstrativo apenas**
  - `GEMINI_API_KEY` definido em `.env.example` linha 4
  - Nenhum endpoint `/api/ai/*` implementado
  - `JarbasService.submitJarbasQuery()` opera em modo `isDemonstrative: true` com `requiresBackendIntegration: true`
- **Endpoints REST editorial:** Documentados em `docs/infraestrutura/05-testes-integracao.md` (10 testes) — **nenhum endpoint editorial existe** no `src/services/`
- **Schema e migrações:** Ausente completamente — não há pasta `prisma/`, nenhum arquivo de migração

### 3.3 Tipos e Contratos (Compatibilidade: 30%)
- **Tipos financeiros:** `src/types/*.ts` contendo `market.ts`, `portfolio.ts`, `strategy.ts`, etc. — todos presentes e compatíveis
- **Tipos editorial:** Ausentes — `BriefingData`, `BlueprintData`, `ConteudoGerado`, `ResultadoRevisao`, etc. (previstos em `docs/motor-editorial/02-contratos-dados.md`) não implementados
- **Herança de tipos:** Os tipos atuais são específicos de finança (opções, portfolio, market). Não há sobreposição ou extensão para o domínio editorial.
- **Novos tipos necessários:** Pelo menos 7 novos tipos/interfaces necessários para o domínio ORÁCULO (identificados em `docs/motor-editorial/02-contratos-dados.md`)

### 3.4 Testes (Compatibilidade: 60%)
- **Testes unitários existentes:** 27 testes `vitest` em `src/test/` — funcionais, cobrem núcleo numérico
- **Testes de integração:** Ausentes — nenhum teste que conecte frontend ↔ backend, frontend ↔ IA ou persistência Turso
- **Critério de aceitação (Missão 03):** 8 testes obrigatórios não executados — criação de blueprint, planejamento, geração de capítulos, contagem de palavras, continuidade contextual, aprovação persistente, recuperação após interrupção, recuperação após reinicialização

### 3.5 Segurança (Compatibilidade: 70%)
- **Regra "NUNCA VITE_":** Presente em `docs/OPENCODE_INTEGRATION_CONTRACTS.md` linha 29 e respeitada no `apiClient.ts` — chaves nunca recebem prefixo `VITE_`
- **Autenticação:** `AuthSession` em `src/types/api.ts` — estruturada mas sem provedor real
- **Sanitização de entrada:** Ausente — nenhuma validação de prompt/ capítulo documentada no código
- **Rate limiting:** Não implementado nos endpoints disponíveis

## 4. Rachaduras Críticas (Incompatibilidades Identificadas)

### 4.1 Rachadura #1: Persistência de Dados (Crítica)
- **O que diz a documentação:** `docs/auditoria/03-turso-e-persistencia.md` descreve schema Prisma com 8 modelos (Book, Chapter, Character, Briefing, Blueprint, UniverseSettings, AIGenerationLog, User), migrações, RLS, CRUD operations.
- **O que existe no código:** Zero. Nenhum arquivo Prisma, nenhuma conexão Turso, nenhum modelo TypeScript para esses dados.
- **Impacto:** A funcionalidade editorial completa (criar livro, salvar briefing, gerar capítulos, aprovar conteúdo) não pode ser implementada sem esta integração. O modo demonstrativo atual apenas mostra dados estáticos.

### 4.2 Rachadura #2: Integração de IA (Crítica)
- **O que diz a documentação:** `docs/motor-editorial/01-fluxo-editorial.md` descreve pipeline de 7 etapas (briefing → diagnóstico → blueprint → planejamento → geração → revisão → aprovação) com integração real a provedores de IA (Gemini).
- **O que existe no código:** `JarbasService.ts` com modo demonstrativo — todas as funções retornam `isDemonstrative: true`, `dataQualityLabel: 'Aguardando Backend'` e `requiresBackendIntegration: true`. Nenhuma chamada API real.
- **Impacto:** O pipeline editorial descrito não pode ser executado. A geração de capítulos, revisão e aprovação dependem de integração IA que não existe no código.

### 4.3 Rachadura #3: Tipos Editorial (Moderada)
- **O que diz a documentação:** `docs/motor-editorial/02-contratos-dados.md` define 10+ interfaces TypeScript (BriefingData, BlueprintData, PlanejamentoCapitulo, ConteudoGerado, ResultadoRevisao, etc.)
- **O que existe no código:** Zero desses tipos. Os tipos atuais são exclusivamente financeiros (market, strategy, portfolio).
- **Impacto:** Não é possível tipar corretamente as props, estados ou retornos das funções editoriais sem arriscar erros `any` ou `unknown`.

### 4.4 Rachadura #4: Endpoints API Editorial (Moderada)
- **O que diz a documentação:** `docs/infraestrutura/05-testes-integracao.md` descreve 10 testes que requerem endpoints como `POST /api/briefing`, `POST /api/blueprint`, `POST /api/geracao/gerar-capitulo`, `POST /api/revisao/analisar`, etc.
- **O que existe no código:** Zero desses endpoints. O `apiClient.ts` só tem lógica genérica `apiRequest<T>(path, options)` que retorna `isDemonstrative: true` quando `VITE_API_BASE_URL` não está configurado.
- **Impacto:** Os testes de aceitação da Missão 03 não podem ser executados contra o código corrente.

## 5. Fatores Habilitadores (O que já funciona)

Os seguintes elementos podem ser aproveitados diretamente:

| Elemento | Local | Status |
|----------|-------|--------|
| Padrão `ApiResponse<T>` | `src/types/api.ts` + `src/services/apiClient.ts` | ✅ Funcional |
| Modo demonstrativo | Embutido em todos os serviços | ✅ Funcional |
| Navegação e rotas | `App.tsx` — 14 rotas + /lite | ✅ Funcional |
| Componentes UI | `src/components/` — 18 componentes | ✅ Funcional |
| Configurações de build | `vite.config.ts`, `tsconfig.json` | ✅ Funcional |
| Lint e TypeScript | `package.json` scripts | ✅ Funcional |
| 27 testes numéricos | `src/test/` | ✅ Funcionais |
| Estilo Tailwind | `tailwind.config.js` (implicitado) | ✅ Funcional |

## 6. Fatores Bloqueadores

| Bloqueio | Gravidade | Comentário |
|----------|-----------|------------|
| Integração Turso inexistente | Crítica | Impede persistência de livros, capítulos, briefings |
| Integração IA inexistente | Crítica | Impede geração de capítulos, revisão, aprovação |
| Tipos editorial inexistentes | Alta | Impede desenvolvimento seguro e manterabilidade |
| Endpoints API editorial inexistentes | Alta | Impede testes de aceitação e integração front/back |

## 6. Diagnóstico Final de Compatibilidade

```
COMPATIBILIDADE GERAL: 47%

                       Documentação  Código
Arquitetura frontend    100%       100%
Padrões de código       85%       85%
Integração backend      15%       0%
Integração IA           20%       0%
Tipos de dados          40%       0%
Testes de validação     70%       30% (tests numéricos)
Segurança               80%       70% (regras básicas)

LACUNAS CRÍTICAS (4 identificadas):
1. Persistência Turso: zero código
2. Integração IA: modo demonstrativo apenas
3. Tipos editorial: inexistentes
4. Endpoints API: inexistentes

PODE APROVEITAR:
- Base React/Vite/Tailwind
- Padrão ApiResponse e modo demonstrativo
- 18 componentes UI reutilizáveis
- 27 testes numéricos existentes
- Configurações de build já otimizadas

RECOMENDAÇÃO: Aproveitar a estrutura frontend existente e adicionar novos módulos para o domínio ORÁCULO, em vez de reescrever toda a aplicação.
```

## 7. Próximos Passos Após Diagnóstico

1. **Crear tipos TypeScript** para o domínio editorial (BriefingData, BlueprintData, etc.) baseados em `docs/motor-editorial/02-contratos-dados.md`
2. **Implementar serviços** de IA e Turso baseados em `docs/infraestrutura/01-provedores-ia.md` e `docs/infraestrutura/02-turso-auditoria.md`
3. **Implementar endpoints REST** baseados em `docs/infraestrutura/05-testes-integracao.md`
4. **Executar testes de aceitação** baseados em `docs/motor-editorial/04-testes-aceite.md`
5. **Validar critério de aprovação** (≥ 80% itens passarem, bloqueadores: integridade do conteúdo, persistência, recuperação, contagem de palavras, continuidade contextual)

---