# 02 — Plano de Implementação da Missão 04

## 1. Visão Geral

Este documento apresenta o plano estruturado de implementação para a Missão 04, baseado no diagnóstico de compatibilidade (Seção 01) e nos requisitos das Missões 01-03. O plano está organizado em fases incrementais, priorizando primeiro os elementos que já podem ser aproveitados e depois abordando as lacunas críticas identificadas.

## 2. Fases de Implementação

### Fase 1: Aproveitamento da Base Existente (Semana 1)
**Objetivo:** Aproveitar ao máximo o que já funciona no `b3-opções-pro` sem reescrever.

**Atividades:**
1.1. **Manter estrutura de pastas e rotas** — As 14 rotas atuais (`/` até `/configuracoes`) mais `/lite` devem permanecer inalteradas.
1.2. **Preservar componentes UI** — Os 18 componentes em `src/components/` devem ser mantidos e, se possível, reused para o domínio editorial (ex: `DataStateView`, `SyncStatusBar`, `DemoDataBanner` podem servir como padrões para estados de livro/editor).
1.3. **Manter padrões de código** — `ApiResponse<T>`, `isDemonstrative`, `VITE_API_BASE_URL` no `.env`, `tsc --noEmit` e `npm test` devem continuar funcionando.
1.4. **Manter 27 testes numéricos** — Garantir que `npm test` continue passando.

**Entregáveis da Fase 1:**
- ✅ Estrutura de pastas preservada
- ✅ Rotas e navegação preservadas
- ✅ 18 componentes UI preservados
- ✅ Padrões de código preservados
- ✅ 27 testes numéricos aprovados

### Fase 2: Tipos TypeScript para Domínio Editorial (Semana 2)
**Objetivo:** Implementar os tipos TypeScript que faltam para o domínio ORÁCULO, baseados em `docs/motor-editorial/02-contratos-dados.md`.

**Atividades:**
2.1. **Criar `src/types/editorial.ts`** com as seguintes interfaces:
   - `BriefingData` (13 campos)
   - `BlueprintData` (com índice e capítulos)
   - `PlanejamentoCapitulo` (com cenas opcionais)
   - `ConteudoGerado` (com fidelidadeAoBriefing, conectividade, modeloIA)
   - `ResultadoRevisao` (com problemas e status)
   - `RegistroAprovacao` (com versaoCapitulo e observacoes)
   - `ProgressoProducao` (percentual, capitulos totais/Concluidos)

2.2. **Atualizar `src/types/api.ts`** se necessário para incluir novos tipos ou extensões.

2.3. **Garantir compatibilidade** — Verificar que os novos tipos não quebram os tipos existentes e que o `typescript` `tsc --noEmit` ainda passa.

**Entregáveis da Fase 2:**
- ✅ `src/types/editorial.ts` com 7+ novas interfaces
- ✅ `npm run lint` e `npm run type-check` aprovados
- ✅ Tipos editorial integrados ao projeto

### Fase 3: Serviços de Integração IA e Turso (Semana 3)
**Objetivo:** Implementar as duas integrações críticas que foram identificadas como lacunas: IA (Gemini) e Persistência (Turso).

**Atividades:**
3.1. **Implementar `src/services/iaService.ts`**:
   - Função `generateChapter(prompt: string, config: object): Promise<ConteudoGerado>`
   - Função `analyzeRevision(conteudoId: string): Promise<ResultadoRevisao>`
   - Função `withRetry(attempts: number, delay: number)` — backoff exponencial
   - Função `withFallback(prompts: string[]): Promise<ConteudoGerado>` — tenta provedores alternativos
   - Tratamento de erros: timeout, rate limit, 403, 500
   - Registro de latência, tokens, custo estimado

3.2. **Implementar `src/services/tursoService.ts`**:
   - Função `connect(): Promise<boolean>` — testar conexão com credenciais do `.env`
   - Função `saveBriefing(briefing: BriefingData): Promise<ApiResponse<boolean>>`
   - Função `saveBlueprint(blueprint: BlueprintData): Promise<ApiResponse<boolean>>`
   - Função `saveChapter(chapterId: string, chapterData: any): Promise<ApiResponse<boolean>>`
   - Função `getChapter(chapterId: string): Promise<ApiResponse<ChapterData>>`
   - Função `updateChapterStatus(chapterId: string, status: string): Promise<ApiResponse<boolean>>`
   - Função `getProgressoProducao(): Promise<ProgressoProducao>`
   - Tratamento de RLS (Row Level Security) e isolamento por usuário

**Entregáveis da Fase 3:**
- ✅ `src/services/iaService.ts` com todas as funções necessárias
- ✅ `src/services/tursoService.ts` com CRUD básico e conectividade
- ✅ Integração testada (pelo menos modo demonstrativo funcional)

### Fase 4: Endpoints REST e Integração Frontend (Semana 4)
**Objetivo:** Implementar os endpoints REST que conectam o frontend ao backend, habilitando os 10 testes de aceitação da Missão 03.

**Atividades:**
4.1. **Criar endpoints no `src/services/apiClient.ts` ou novo arquivo:**
   - `POST /api/briefing` — salvar briefing
   - `GET /api/briefing/:id` — recuperar briefing
   - `POST /api/blueprint` — salvar blueprint
   - `GET /api/blueprint/:id` — recuperar blueprint
   - `POST /api/geracao/gerar-capitulo` — gerar capítulo via IA
   - `POST /api/revisao/analisar` — analisar revisão
   - `POST /api/revisao/aprovar` — aprovar capítulo
   - `GET /api/producao/progresso/:livroId` — obter progresso

4.2. **Integrar serviços ao `apiClient.ts`**:
   - Adaptar `currentConfig` para incluir configurações de IA e Turso
   - Adicionar tratamento de `isDemonstrative` para cada tipo de chamada
   - Garantir que chamadas reais usem `isDemonstrative: false` e chamadas de teste usem `isDemonstrative: true`

**Entregáveis da Fase 4:**
- ✅ Pelo menos 7 dos 10 endpoints testados (Missão 03 Seção 2)
- ✅ Chamadas `apiRequest` retornando dados reais (quando credenciais configuradas) ou `isDemonstrative: false` (modo configurado)
- ✅ Novos endpoints seguindo o padrão `ApiResponse<T>`

### Fase 5: Testes de Aceitação e Validação (Semana 5)
**Objetivo:** Executar os 8 testes de aceitação obrigatórios e validar o critério de conclusão.

**Atividades:**
5.1. **Executar os 8 testes da lista canônica:**
   - Teste 1: Criação de blueprint
   - Teste 2: Planejamento e estruturação do índice
   - Teste 3: Geração de capítulos
   - Teste 4: Contagem de palavras
   - Teste 5: Continuidade contextual
   - Teste 6: Aprovação persistente
   - Teste 7: Recuperação após interrupção
   - Teste 8: Recuperação após reinicialização

5.2. **Validar critério de aprovação:**
   - ✅ Pelo menos 80% dos itens aprovados
   - ✅ Integridade do conteúdo aprovado (nunca substituir silenciosamente)
   - ✅ Persistência das aprovações (sobrevivem recarregue de página)
   - ✅ Recuperação de produção (dados persistem após reinicialização)
   - ✅ Contagem de palavras dentro da margem (10% do estimado)
   - ✅ Continuidade contextual (personagens/locais consistentes entre capítulos)

5.3. **Corrigir falhas identificadas** — Ajustar parâmetros, prompts ou configurações para aprovar testes.

**Entregáveis da Fase 5:**
- ✅ Todos os 8 testes de aceitação executados
- ✅ Relatório de resultados preenchido
- ✅ Critério de conclusão da Missão 03 validado (ou documentação dos gaps remanescentes)

### Fase 6: Consolidamento e Documentação (Semana 6)
**Objetivo:** Consolidar todos os cambios, criar a documentação de execução e preparar para a próxima missão.

**Atividades:**
6.1. **Criar `docs/missao-04/03-implementacao-realizada.md`** — documento detalhando o que foi realmente implementado com evidências (códigos de arquivo, trechos, prints de tela se aplicável).
6.2. **Criar `docs/missao-04/04-resultados-testes.md`** — relatório com resultados quantitativos dos testes (quantos passaram, quantos falharam, stats de contagem de palavras, etc).
6.3. **Criar `docs/missao-04/05-integracao-persistencia.md`** — dokumentação da integração Turso e IA, como funciona, credenciais necessárias, exemplos.
6.4. **Criar `docs/missao-04/06-pendencias-e-bloqueios.md`** — lista completa de o que ainda falta, por quê e bloqueadores conhecidos.
6.5. **Criar `docs/missao-04/07-relatorio-final.md`** — relatório final formatado com a tabela solicitada na Seção 11 da Missão 04 (área | implementação | testes | status).

**Entregáveis da Fase 5:**
- ✅ `docs/missao-04/03-implementacao-realizada.md`
- ✅ `docs/missao-04/04-resultados-testes.md`
- ✅ `docs/missao-04/05-integracao-persistencia.md`
- ✅ `docs/missao-04/06-pendencias-e-bloqueios.md`
- ✅ `docs/missao-04/07-relatorio-final.md`

## 3. Critério de Aprovação por Fase

| Fase | Critério de Aprovação | Conseqüência se Falhar |
|------|----------------------|------------------------|
| Fase 1 | ✅ 100% dos itens preservados | Voltar ao estado anterior e reavaliar |
| Fase 2 | ✅ `npm run lint` + `npm run type-check` aprovados | Corrigir/typesystem que quebrou |
| Fase 3 | ✅ `iaService.ts` e `turboService.ts` compilam e têm funções exportadas | Implementar funções menores ou stubs inicialmente |
| Fase 4 | ✅ Pelo menos 50% dos 10 endpoints testados com `isDemonstrative: false` (com credenciais) ou `isDemonstrative: true` (modo demo) | Simplificar endpoints ou ampliar modo demo |
| Fase 5 | ✅ Pelo menos 6 dos 8 testes de aceitação passarem | Identificar gaps e ajustar prompts/configurações |
| Fase 6 | ✅ Todos os 7 documentos de execução criados | Documentar gaps e pausar missão |

## 4. Riscos e Mitigações

| Risco | Probabilidade | Impacto | Mitigação |
|-------|--------------|---------|-----------|
| Quebra de tipos existentes ao adicionar novos tipos editorial | Média | Média | Criar tipos em arquivo separado `editorial.ts` e testar `tsc --noEmit` antes de integrar ao `api.ts` |
| Falha ao conectar Turso sem credenciais | Alta | Alta | Implementar modo demonstrativo desde o início; usuário configura `.env` antes de testes reais |
| Falha na integração IA (timeout, rate limit) | Alta | Média | Implementar `withRetry` e `withFallback` desde o início; mostrar mensagens user-friendly em vez de crashes |
| Falha nos testes de aceitação (> 2 falhas) | Média | Média | Ajustar prompts, temperatura, maxTokens; revisar se testes estavam muito restritivos |
| Falha ao preservar retrocompatibilidade | Média | Alta | Manter arquivos de tipo antigos funcionando; fazer migrations graduais; documentar mudanças |

## 5. Estrutura Final de Arquivos

Ao final da Missão 04, a estrutura esperada é:

```
docs/missao-04/
01-diagnostico-compatibilidade.md  ✅ (já criado)
02-plano-implementacao.md          ✅ (já criado)
03-implementacao-realizada.md      ⏳ (a criar durante a execução)
04-resultados-testes.md            ⏳ (a criar durante a execução)
05-integracao-persistencia.md      ⏳ (a criar durante a execução)
06-pendencias-e-bloqueios.md       ⏳ (a criar durante a execução)
07-relatorio-final.md               ⏳ (a criar durante a execução)

src/types/editorial.ts              ⏳ (a criar durante a execução)
src/services/iaService.ts           ⏳ (a criar durante a execução)
src/services/tursoService.ts        ⏳ (a criar durante a execução)

src/services/apiClient.ts (atualizado) ⏳ (a criar durante a execução)

Total: 13 arquivos/new ou modificados
```

---