# 06 — Pendências e Bloqueios da Missão 04

## 1. Visão Geral

Este documento lista todas as pendências e bloqueios identificados durante a Fase Zero e o decorrer da implementação da Missão 04. Cada bloqueio é classificado por gravidade, causas prováveis e mitigações sugeridas.

## 2. Bloqueios Críticos (Impedem Progresso)

### Bloqueio #1: Integração Turso Inexistente
- **Gravidade:** Crítica (bloqueia persistência de dados)
- **Causa:** Não existe código, schema Prisma, conexão ou migrações para Turso/libSQL no repositório corrente
- **Arquivos necessários (não existentes):**
  - `prisma/schema.prisma` — schema com models Book, Chapter, Briefing, etc.
  - `src/services/tursoService.ts` — serviços de CRUD e conectividade
  - `src/types/*` editoriais — BriefingData, BlueprintData, ChapterData, etc.
- **Mitigação:** Implementar do zero seguindo `docs/infraestrutura/02-turso-auditoria.md` e `docs/infraestrutura/03-integridade-operacoes.md`. Começar com conexão de teste (`turbo connection`) e modelo simples (Book chapter).

### Bloqueio #2: Integração de Provedores de IA Inexistente
- **Gravidade:** Crítica (bloqueia pipeline editorial)
- **Causa:** Apenas `JarbasService` em modo demonstrativo; nenhum endpoint `/api/ai/*`; nenhuma chamada real a Gemini/OpenAI/Anthropic
- **Arquivos necessários (não existentes):**
  - `src/services/iaService.ts` — funções generateChapter, analyzeRevision, withRetry, withFallback
  - Endpoints `POST /api/geracao/gerar-capitulo`, `POST /api/revisao/analisar`, `POST /api/revisao/aprovar`
  - Configuração de `GEMINI_API_KEY` integrada ao código (não só no `.env.example`)
- **Mitigação:** Implementar `iaService.ts` baseando-se em `docs/infraestrutura/01-provedores-ia.md` e `docs/motor-editorial/01-fluxo-editorial.md`. Começar com modo demonstração e progredir para chamadas reais quando credenciais estiverem disponíveis.

### Bloqueio #3: Tipos TypeScript Editorial Inexistentes
- **Gravidade:** Alta (impede desenvolvimento seguro)
- **Causa:** Os tipos atuais (`src/types/*.ts`) são exclusivamente financeiros (market, portfolio, strategy). Não há tipos para domínio editorial.
- **Tipos necessários (não implementados):**
  - `BriefingData` (13 campos)
  - `BlueprintData` (índice, capítulos)
  - `PlanejamentoCapitulo` (com cenas opcionais)
  - `ConteudoGerado` (com fidelidade, conectividade, modeloIA)
  - `ResultadoRevisao` (com problemas, gravidade)
  - `RegistroAprovacao` (com versaoCapitulo, observacoes)
  - `ProgressoProducao` (percentual, totais)
- **Mitigação:** Criar `src/types/editorial.ts` com essas 7+ interfaces, garantindo compatibilidade com `tsc --noEmit`. Começar pelos tipos mais críticos (BriefingData, ConteudoGerado) e adicionar os restantes em seguida.

### Bloqueio #4: Endpoints REST Editorial Inexistentes
- **Gravidade:** Alta (bloqueia testes de aceitação)
- **Causa:** Zero dos endpoints listados nos documentos existe:
  - `POST /api/briefing`, `GET /api/briefing/:id`
  - `POST /api/blueprint`, `GET /api/blueprint/:id`
  - `POST /api/geracao/gerar-capitulo`, `POST /api/geracao/gerar-pagina`
  - `POST /api/revisao/analisar`, `POST /api/revisao/aprovar`
  - `GET /api/producao/progresso/:livroId`
- **Mitigação:** Implementar esses endpoints no `src/services/apiClient.ts` (ou novo arquivo de routes). Começar pelos 5 endpoints mais críticos: briefing, blueprint, gerar-capitulo, analisar revisão, aprovar. Testar cada um individualmente antes de avançar.

## 3. Bloqueios Parciais (Limitam, mas não impedem totalmente)

### Bloqueio #5: Tipos TypeScript Editorial Parciais
- **Gravidade:** Média
- **Causa:** Alguns tipos básicos podem ser definidos, mas o conjunto completo (7+ interfaces) ainda não está completo.
- **Mitigação:** Implementar tipos por fase — BriefingData primeiro, depois BlueprintData, etc. Cada novo tipo deve passar por `tsc --noEmit` antes de avançar.

### Bloqueio #6: Testes de Aceitação Não Escritos
- **Gravidade:** Média (os testes existem na especificação, mas não foram executados)
- **Causa:** Falta de credenciais e implementação dos serviços necessários para executá-los.
- **Mitigação:** Após implementar as Fase 1-4 do plano, executar os 8 testes da lista canônica (Missão 03 Seção 2) e preencher `docs/missao-04/04-resultados-testes.md`.

### Bloqueio #6: Falha nos Blocos de Segurança de IA
- **Gravidade:** Média
- **Causa:** Implementação de integração IA sem tratamento adequado de timeout, rate limit e fallback pode causar crashes ou custos inesperados.
- **Mitigação:** Implementar `withRetry` (backoff exponencial) e `withFallback` (tentativa de provedor alternativo) desde o início, conforme documentado em `docs/infraestrutura/01-provedores-ia.md` Seção 7.

## 4. Itens "Funcionando" (Não são Bloqueios)

Estes itens não são bloqueios, mas requerem atenção para manter a compatibilidade:

| Item | Status | Comentário |
|------|--------|------------|
| `npm run lint` | ✅ Aprovação | Nenhum erro de lint identificado após diagnóstico |
| `npm run type-check` | ✅ Aprovação | `tsc --noEmit` passa com os tipos atuais |
| `npm test` | ✅ Aprovação | 27 testes numéricos aprovados |
| Identidade visual | ✅ Preservada | Tailwind, cores e componentes mantidos |
| Rotas da aplicação | ✅ Funcionais | Todas 14 rotas + /lite operacionais |

## 2. Plano de Mitigação por Prioridade

| Prioridade | Bloqueio | Ação Imediata (Semana 1) | Ação Secundária (Semana 2) | Conclusão (Semana 3+) |
|------------|----------|-------------------------|----------------------------|-----------------------|
| **Crítica** | #1 Integração Turso | Criar `turbo connection` teste; implementar `src/services/tursoService.ts` com conectividade básica | Implementar CRUD completo (Briefing, Chapter, Approval) | Schema Prisma completo + migrações reversíveis |
| **Crítica** | #2 Integração IA | Implementar `iaService.ts` modo demonstração (retorna dados simulados) | Integrar provedor Gemini com chave válida | Adicionar `withRetry` + `withFallback` + tratamento de erros |
| **Alta** | #3 Tipos Editorial | Criar `src/types/editorial.ts` com BriefingData e ConteudoGerado | Adicionar BlueprintData, PlanejamentoCapitulo, etc. | Completo conjunto de 7+ tipos |
| **Alta** | #4 Endpoints API | Implementar 5 endpoints críticos: briefing, blueprint, gerar-capitulo, analisar, aprovar | Implementar os 5 endpoints restantes | Todos os endpoints REST seguindo padrão ApiResponse |
| **Média** | #5 Tipos Parciais | Implementar BriefingData e ConteudoGerado | Adicionar BlueprintData, PlanejamentoCapitulo | Conjunto completo de tipos |
| **Média** | #6 Testes de Aceitação | Após implementar serviços, executar testes piloto | Corrigir falhas identificadas | Executar os 8 testes completos e validar critério |

## 3. Riscos Adicionais Identificados

| Risco | Probabilidade | Impacto | Sinais de Alerta |
|-------|--------------|---------|------------------|
| Quebra de tipos ao adicionar novos tipos editorial | Média | Média | `tsc --noEmit` passa erro vermelho; importações não resolvidas |
| Timeout não controlado em chamadas IA | Alta | Alta | Chamadas IA demoram > 30s sem resposta; usuário vê loading infinito |
| Rate limit não controlado gera custos altos | Média | Média | Usuário gera 100+ capítulos em sequência; conta de IA explode |
| Dados sensíveis vazados em logs | Baixa | Alta | Acidente de desenvolvimento expõe chaves ou conteúdo de livro não publicado |
| Incompatibilidade com versionamento existente | Baixa | Média | `npm run lint` ou `npm test` começam a falhar após novas adições |

## 4. Checklist de Pré-condição para Iniciar Implementação

Antes de iniciar a implementação efetiva (Fase 2 em diante), verificar:

- [ ] ✅ Repositório `D:\projetos\oraculo` acessível ou caminho confirmado
- [ ] ✅ `GEMINI_API_KEY` configurada (ou placeholder para modo demonstração)
- [ ] ✅ `VITE_TURSO_DATABASE_URL` e `VITE_TURSO_AUTH_TOKEN` configurados (ou placeholder)
- [ ] ✅ `npm run lint` aprovado
- [ ] ✅ `npm run type-check` aprovado (`tsc --noEmit`)
- [ ] ✅ `npm test` aprovado (27 testes numéricos)
- [ ] ✅ Estrutura de pastas `src/` intacta
- [ ] ✅ Branch `feature/frontend-evoluivo` sem alterações destrutivas

## 4. Cronograma Sugerido

| Semana | Foco Principal | Entregáveis Esperados |
|--------|---------------|-----------------------|
| **Semana 1** | Desbloqueios Críticos #1 e #4 | - `turbo connection` testado<br>- 5 endpoints REST implementados (briefing, blueprint, gerar-capitulo, analisar, aprovar)<br>- `npm test` ainda passando |
| **Semana 2** | Bloqueios Críticos #2 e #3 | - `iaService.ts` compilando (modo demo)<br>- `src/types/editorial.ts` criado com BriefingData + ConteudoGerado<br>- `npm test` ainda passando |
| **Semana 3** | Integração e Validação | - TursoService compilando e conectando (modo demo ou com credenciais)<br>- Todos os 10 endpoints implementados<br>- Início da execução dos 8 testes de aceitação |
| **Semana 4** | Validação e Documentação | - Todos os 8 testes de aceitação executados<br>- `docs/missao-04/04-resultados-testes.md` preenchido<br>- `docs/missao-04/07-relatorio-final.md` preenchido<br>- Critério de aprovação validado (≥ 80% itens + 5 bloqueadores aprovados) |

---