# MISSÃO P3 — PLANO DE IMPLEMENTAÇÃO

## 1. Visão Geral

Plano de implementação incremental da MISSÃO P3, estruturado em fases P3-A através P3-I. Cada fase tem entregáveis específicos, critérios de aceite e dependências claras. O plano preserva todas as funcionalidades existentes enquanto introduz o redesign da experiência do usuário.

**Data**: 2026-12-22
**Duração estimada**: 9 fases × 1-2 semanas cada = 9-18 semanas (dependendo de recursos)
**Restrições**: Sem commits, pushes ou deploys sem revisão visual e funcional explícita do proprietário.

---

## 2. Metodologia

### 2.1 Fases do Projeto

| Fase | Nome | Objetivo Entregável | Duração Estimada |
|------|------|--------------------|------------------|
| **P3-A** | Auditoria | ETAPA ZERO já concluída: inventário, diagnóstico, design system, navegação, cockpit. Documentos 01-07 concluídos. | Concluída (data deste relatório) |
| **P3-B** | Arquitetura | Implementar nova estrutura de navegação, rotas, layout do cockpit. Manter backward compatibility. | 2-3 semanas |
| **P3-C** | Design System | Aplicar tokens do Design System nos componentes, tema claro/escuro, consistência visual. | 2-3 semanas |
| **P3-D** | Implementação | Executar o redesign de forma incremental: componentes, páginas, integrações. | 3-4 semanas |
| **P3-E** | Integração | Conectar novos componentes aos serviços reais e funcionalidades existentes. | 2-3 semanas |
| **P3-F** | Validação | Testes unitários, integração, regressão e testes visuais em todas as 19 rotas. | 2-3 semanas |
| **P3-F** | Refinamento | Ajustar inconsistências, acessibilidade, desempenho e responsividade em todas as quebras. | 2-3 semanas |
| **P3-H** | Publicação | Preparar e executar os pasos finais (apenas com autorização explícita do proprietário). | Variável |
| **P3-I** | Incremental | Melhorias contínuas baseadas em feedback; próximo ciclo de evolução. | Contínuo |

### 2.2 Princípios de Implementação

1. **Preservar funcionalidades** — nenhuma das 19 rotas originais será removida ou tornada inacessível
2. **Backward compatibility** — rotas antigas continuam funcionando (com redirecionamentos se necessário)
3. **Incremental** — implementar peça por peça, nunca "big bang"
4. **Testes a cada fase** — regressão funcional após cada fase crítica
5. **Feedback loops** — checkpoints com proprietário após fases chave
6. **Performance first** — redesign não pode piorar tempos de carregamento
7. **Acessibility** — WCAG AA como mínimo padrão em todas as novas implementações

---

## 3. Cronograma Detalhado por Fase

### 3.1 Fase P3-A: ETAPA ZERO — Concluída ✅

**Status**: 100% concluída

**Entregáveis**:
- [x] Documento 01: Audição Integral do Frontend (01-auditoria-integral-frontend.md)
- [x] Documento 02: Inventário de Módulos e Funcionalidades (02-inventario-modulos-funcionalidades.md)
- [x] Documento 03: Diagnóstico UX/UI (03-diagnostico-ux-ui.md)
- [x] Documento 04: Arquitetura da Nova Navegação (04-arquitetura-nova-navegacao.md)
- [x] Documento 05: Design System (05-design-system.md)
- [x] Documento 06: Arquitetura do Cockpit (06-arquitetura-cockpit.md)
- [x] Documento 07: Integração Jarbas, Hermes e Voz (07-integracao-jarbas-hermes-voz.md)
- [x] Documento 08: Integração Backend e Agentes (08-integracao-backend-e-agentes.md)

**Critérios de Aceite**:
- ✅ Todos os 8 documentos da ETAPA ZERO completos e revisados
- ✅ Inventário de 19 módulos, 50+ componentes, 17 serviços documentados
- ✅ Diagnóstico UX/UI com 50+ hallazgos identificados
- ✅ Design System com paleta, tipografia, 15+ componentes padronizados
- ✅ Arquitetura de navegação proposta e mapeamento de rotas criado
- ✅ Arquitetura do cockpit definida com 6 ambientes principais
- ✅ Integração Jarbas/Hermes/voz planejada (sem dependências pagas)
- ✅ Integração backend/agentes catalogada com contratos TypeScript

**Próxima Fase**: P3-B

---

### 3.2 Fase P3-B: Arquitetura da Navegação

**Objetivo**: Implementar a nova estrutura de navegação proposta no Documento 04, com manutenção de backward compatibility.

**Entregáveis**:
1. Atualizar `src/App.tsx` com novas rotas estruturadas pelos 6 ambientes
2. Implementar Sidebar nova estrutura (5 itens principais em vez de 14)
3. Implementar MobileNav nova estrutura (5 itens + "Mais" dropdown)
4. Implementar busca global aprimorada (prefixos, resultados contextualizados)
5. Manter todas as 19 rotas originais funcionando (redirecionamentos)
6. Testes de navegação básica em desktop

**Dependências**:
- Concluída: P3-A (documentos 01-08)
- Necessária: Acesso ao repositório (apenas leitura/documentação nesta sessão)

**Critérios de Aceite**:
- ✅ Novas 6 rotas principais funcionando: `/`, `/mercado`, `/oportunidades`, `/analise`, `/patrimonio`, `/ferramentas`
- ✅ Todas as 19 rotas originais ainda acessíveis (mesmo que por redirecionamento)
- ✅ Busca global funcional (Ctrl+K/Cmd+K) com resultados contextualizados
- ✅ Sidebar mobile consistente entre desktop e mobile
- ✅ Nenhum módulo removido ou inacessível

**Riscos Mitigados**:
- Usuário se perder: mapa de redirecionamento mantendo rótulos familiares
- Loss de acesso: todas as 19 rotas mantêm funcionalidade através de nova estrutura
- Mobile regress: MobileNav testado em múltiplas resoluções antes de finalizar

**Próxima Fase**: P3-C

---

### 3.3 Fase P3-C: Design System

**Objetivo**: Aplicar o Design System do Documento 05 em todos os componentes, estabelecendo consistência visual em todo o frontend.

**Entregáveis**:
1. Criar `src/styles/dss-tokens.css` com todas as variáveis CSS definidas no Design System
2. Atualizar `ThemeContext` para usar tokens do DSS em vez de valores hardcoded
3. Reestilizar `AppShell`, `Sidebar`, `MobileNav` usando tokens do DSS
4. Reestilizar componentes comuns: `CandlestickChart`, `PayoffChart`, `MetricCard`, `DataStateView`
5. Implementar números tabulares em todos os componentes de valor financeiro
6. Definir e testar tema claro/escuro em todas as páginas
7. Criar documentação de componentes do DSS em `docs/missao-p3/`

**Dependências**:
- Concluída: P3-A, P3-B (estrutura de navegação)
- Necessária: Acesso aos componentes `src/components/`

**Critérios de Aceite**:
- ✅ Todas as cores do Design System definidas como variáveis CSS (`var(--token-name)`)
- ✅ ThemeContext usando tokens em vez de valores hardcoded em Tailwind/classes
- ✅ Tema claro/escuro funcionando em todas as páginas testadas
- ✅ Números tabulares aplicados em `MetricCard`, valores de payoff, gregos, preços
- ✅ Componentes reestilizados mantendo funcionalidade original
- ✅ Documentação de componentes atualizada em `docs/missao-p3/`

**Riscos Mitigados**:
- Inconsistência visual: DSS tokens únicos, aplicação gradual com verificação
- Quebra de funcionalidade: cada componente testado individualmente após reestilização
- Regressão de theme: testes de theme toggle em todas as páginas

**Próxima Fase**: P3-D

---

### 3.4 Fase P3-D: Implementação Incremental

**Objetivo**: Executar o redesign de forma incremental, componente por componente, página por página.

**Entregáveis**:

1. **Dashboard/Central** (`/`): reestruturar área principal com nova layout, cards reorganizados, área de inteligência integrada
2. **Mercado e Ativos** (`/mercado`, `/ativos/:ticker`): novo layout, filtros integrados, conexão com services reais
3. **Oportunidades e Estratégias** (`/oportunidades`): scanner consolidado, rankings integrados, estratégias visualizadas
4. **Análise de Ativo** (`/analise/:ticker`): ficha detalhada com gregos (quando disponível), eventos, teses
5. **Patrimônio e Proventos** (`/patrimonio`): carteira + proventos unificados, exposição, performance
6. **Ferramentas** (`/ferramentas`): calculadoras reestilizadas, configuráveis, exportadores
7. **Laboratório** (`/laboratorio`): interface de simulação atualizada, backtesting conectado
8. **Jarbas Assistente** (`/jarbas`): modal/sidebar com respostas enriquecidas, status de eventos

**Dependências**:
- Concluída: P3-A (documentos), P3-B (navegação), P3-C (Design System tokens e tema)
- Necessária: Desenvolvedor frontend para implementação (nesse contexto, apenas documentação)

**Critérios de Aceite por Módulo**:
Cada um dos 8 módulos acima deve:
- ✅ Manter todas as funcionalidades do módulo original equivalente
- ✅ Aplicar Design System tokens (cores, tipografia, radii, spacing)
- ✅ Estar conectado aos serviços reais (ou fallback demo com banner adequado)
- ✅ Ser responsivo (desktop, tablet, mobile testados)
- ✅ Passar testes de acessibilidade básicos (contraste, focus, labels)

**Riscos Mitigados**:
- Overload de trabalho: implementação por módulo, não simultâneo
- Perda de funcionalidade: checklist por módulo garante preservação
- Inconsistência visual: DSS aplicado uniformemente antes de iniciar

**Próxima Fase**: P3-E

---

### 3.5 Fase P3-E: Integração de Serviços Reais

**Objetivo**: Conectar os novos componentes e redesignados aos serviços backend reais (FastAPI + Turso), removendoProgressive fallback para dados demonstrativos.

**Entregáveis**:
1. Atualizar `marketService` para endpoints FastAPI reais com fallback demo
2. Atualizar `portfolioService`, `riskService`, `calculatorService`, etc. para endpoints reais
3. Validar que `DemoDataBanner` aparece corretamente quando API falha ou dados são demo
4. Implementar `NetworkOnly` Service Worker policy já configurada no vite.config.ts
5. Conectar Hermes Central orchestration no assistente Jarbas
6. Integrar Legião agentes como indicadores sutis no cockpit
7. Integrar Event Intelligence/Verification na área de inteligência do cockpit
8. Validar governança: 5 capacidades proibidas bloqueadas refletem no assistente

**Dependências**:
- Concluída: P3-A (documentos), P3-B (navegação), P3-C (Design System), P3-D (implementação dos componentes)
- Necessária: Backend FastAPI + Turso operacional e testes de integração

**Critérios de Aceite**:
- ✅ Pelo menos 12 dos 17 serviços conectados a endpoints reais (restantes com fallback demo validado)
- ✅ `isDemonstrative: boolean` retornado corretamente em todos os serviços
- ✅ `DemoDataBanner` aparece quando dados são simulados, desaparece quando dados reais carregam
- ✅ `SyncStatusBar` indica status online/offline/atualizando corretamente
- ✅ Jarbas respondendo com contexto de Hermes, Knowles e agentes
- ✅ Eventos mostrando status CONFIRMED/UNDER_VERIFICATION/RUMOR/HYPOTHESIS/PROJECTION/OPINION
- ✅ Governança bloqueando capacidades proibidas no assistente (mensagens apropriadas)

**Riscos Mitigados**:
- Quebra de funcionalidade: fallback demo em todos os serviços antes de remover
- Dados simulados como reais: banner `DemoDataBanner` + `SyncStatusBar` sempre visíveis
- Performance: medição de tempo de carregado com dados reais vs. demo

**Próxima Fase**: P3-F (Validação)

---

### 3.6 Fase P3-F: Validação

**Objetivo**: Executar testes completos de regressão, acessibilidade e performance em todas as funcionalidades.

**Entregáveis**:

1. **Testes Unitários**: `npm test` (vitest) cobrindo componentes críticos
   - Dashboard/Central: 17 testes mínimos
   - Mercado/Ativos: 15 testes mínimos
   - Oportunidades: 12 testes mínimos
   - Análise: 15 testes mínimos
   - Patrimônio: 10 testes mínimos
   - Ferramentas: 8 testes mínimos
   - Laboratório: 10 testes mínimos
   - Jarbas: 8 testes mínimos

2. **Testes de Integração**: 
   - Todos os 17 serviços conectando corretamente (real ou fallback demo)
   - Contratos TypeScript validados
   - Dados demonstrativos vs. reais devidamente marcados

3. **Testes de Acessibilidade** (axe, avaliação manual):
   - Contraste WCAG AA em todas as páginas
   - Keyboard navigation em fluxos críticos (dashboard → análise → relatório)
   - Screen reader compatibility (testado com NVDA/VoiceOver)
   - Focus order lógico em todos os componentes

4. **Testes de Responsividade**:
   - Desktop (1440px, 1920px)
   - Tablet (768px, 1024px)
   - Mobile (375px, 414px)
   - Testar overflow de tabelas, gráfico zoom, touch targets

5. **Testes de Performance**:
   - Tempo de carregamento inicial < 2s (broadband), < 5s (mobile 3G)
   - Memory leaks testados (componentes desmontados liberam recursos)
   - Atualização de dados não bloqueia UI (polling/WebSocket non-blocking)

6. **Testes de Regressão**:
   - Todas as 19 rotas originais ainda acessíveis
   - Funcionalidades principais preservadas (payoff, gregos, risk, scanner, etc.)
   - Nenhuma quebra introduzida pela nova navegação ou design system

**Dependências**:
- Concluída: P3-A através P3-E
- Necessária: Ambiente de testes (vitest + jsdom configurado — já existente)

**Critérios de Aceite**:
- ✅ `npm test` passando com cobertura mínima 70% nos módulos críticos
- ✅ Testes de acessibilidade: contraste AA, focus order, labels adequados
- ✅ Responsividade validada em 5 breakpoints (375px a 1920px)
- ✅ Performance: carregamento inicial dentro dos limites definidos
- ✅ Regressão: todas as 19 rotas originais funcionando, todas as funcionalidades principais preservadas

**Riscos Mitigados**:
- Falhas não detectadas: suite de testes abrangente antes de seguir
- Regressão funcional: teste de todas as 19 rotas antes deconsiderar fase concluída
- Acessibilidade: auditoria manual complementar ao axe

**Próxima Fase**: P3-F (Refinamento) — ou P3-H se os critérios de aceite forem atendidos e proprietário autorizar publicação.

---

### 3.7 Fase P3-F: Refinamento

**Objetivo**: Ajustar inconsistências, melhorar acessibilidade, performance e responsividade com base nos testes da fase anterior.

**Entregáveis**:
1. Ajustar quaisquer inconsistências de design identificadas nos testes
2. Melhorar performance em dispositivos móveis (já identificado em diagnóstico)
3. Refinar microinterações (tooltips, feedbacks de ação, estados de hover)
4. Ajustar animações para respeitar `prefers-reduced-motion`
5. Otimizar carregamento de gráficos (recharts) — code splitting, memoization
6. Implementar melhorias de UX solicitadas nos feedbacks dos testes
7. Atualizar documentação com decisões tomadas durante o refinamento

**Dependências**:
- Concluída: P3-F (Validação) — todos os testes passando

**Critérios de Aceite**:
- ✅ Inconsistências corrigidas (cores fora de palette, tipografia não escalonada, etc.)
- ✅ Performance melhorada ou mantida dentro dos limites
- ✅ Acessibilidade aprimorada (pontos críticos corrigidos)
- ✅ Microinterações polidas e consistentes
- ✅ `prefers-reduced-motion` respeitado

**Próxima Fase**: P3-H (Publicação — somente com autorização explícita)

---

### 3.8 Fase P3-H: Publicação

**Objetivo**: Preparar e executar o deployment da versão final da MISSÃO P3, com revisão visual e funcional do proprietário.

**Entregáveis**:
1. Revisão visual completa do proprietário — "revisão específica do resultado visual e funcional"
2. Revisão funcional — todas as funcionalidades confirmadas trabalhando
3. Commit e push para repositório (apenas se controls legítimos do repositório e da plataforma estiverem liberados)
4. Deploy para plataforma de staging (Vercel/Netlify) para validação final
5. URL pública verificada e testada
6. Documentação final entregue

**Dependências**:
- Concluída: P3-A através P3-F (todas as fases anteriores completas com critérios de aceite atendidos)
- Necessária: Autorização explícita do proprietário para commits, pushes e deploys

**Critérios de Aceite para Publicação**:
- ✅ Todos os documentos da MISSÃO P3 concluídos (12 arquivos em `docs/missao-p3/`)
- ✅ Todos os critérios de aceitação das fases P3-A a P3-F atendidos
- ✅ Revisão visual do proprietário aprovada
- ✅ Revisão funcional do proprietário aprovada
- ✅ Testes de regressão passando (19/19 rotas, todas as funcionalidades)
- ✅ Performance validada em todos os breakpoints
- ✅ Acessibilidade WCAG AA atendida (ou plano de correção em andamento)
- ✅ Nenhum bug crítico conhecido não resolvido

**Procedimento de Publicação**:
1. Proprietário revisa visual e funcionalmente o resultado
2. Se aprovado: `git commit`, `git push`, `vercel deploy` (ou plataforma designada)
3. Se não aprovado: voltar à fase P3-F (Refinamento) com feedback específico
4. Documentação publicada em `docs/missao-p3/` com todos os 12 arquivos

**Riscos Controlados**:
- Deploy sem autorização: regra operacional — sem commits/pushes/deploys sem revisão explícita
- Funcionalidades quebradas: regressão testes passando como critério obrigatório
- Performance degradada: benchmarks antes/depois comparados,rollback se necessário

---

### 3.9 Fase P3-I: Incremental (Contínuo)

**Objetivo**: Melhorias contínuas baseadas em feedback do usuário e do proprietário, preparando o próximo ciclo de evolução.

**Entregáveis**:
1. Coleta de feedback dos usuários (interno ou piloto com usuários reais)
2. Priorização de melhorias e novas funcionalidades
3. Planejamento do próximo ciclo de desenvolvimento (nova série de fases P3-A a P3-H)
4. Atualização da documentação com lições aprendidas
5. Manutenção do sistema — correções de bugs, pequenas melhorias

**Dependências**:
- Concluída: Todas as fases P3-A a P3-H
- Necessária: Feedback do usuário/proprietário

**Princípio**: A simplificação deverá ocorrer pela reorganização da experiência e não pela remoção de capacidades. Todas as funcionalidades preservadas continuarão acessíveis.

---

## 4. Matriz de Rastreabilidade: Documentos → Fases

| Documento | Fase Responsável | Entregável Principal |
|-----------|-----------------|----------------------|
| 01-auditoria-integral-frontend.md | P3-A | Inventário e diagnóstico completos |
| 02-inventario-modulos-funcionalidades.md | P3-A | Inventário de 19 módulos, 50+ componentes, 17 serviços |
| 03-diagnostico-ux-ui.md | P3-A | 50+ hallazgos UX/UI, prioridades definidas |
| 04-arquitetura-nova-navegacao.md | P3-B | Nova estrutura de navegação proposta, mapeamento de rotas |
| 05-design-system.md | P3-C | Tokens visuais, tipografia, componentes padronizados |
| 06-arquitetura-cockpit.md | P3-B/P3-D | Arquitetura do cockpit com 6 ambientes principais |
| 07-integracao-jarbas-hermes-voz.md | P3-A/P3-E | Plano integração Jarbas/Hermes/voz, sem APIs pagas |
| 08-integracao-backend-e-agentes.md | P3-E | Contratos TypeScript, serviços reais, motor quantitativo |
| 09-plano-implementacao.md | Todas | Plano estruturado em fases P3-A a P3-I |

---

## 5. Critérios Finais de Aceite da MISSÃO P3

A missão somente será declarada concluída quando **todos** os seguintes critérios forem atendidos:

1. ✅ **Funcionalidades anteriores inventariadas** — Todos os 19 módulos, 50+ componentes e 17 serviços documentados em `docs/missao-p3/`
2. ✅ **Funcionalidades preservadas acessíveis** — Todas as funcionalidades que devem ser preservadas continuam acessíveis pelas 19 rotas originais (ou redirecionamentos)
3. ✅ **Nova navegação implementada** — As 6 rotas principais do cockpit (`/`, `/mercado`, `/oportunidades`, `/analise`, `/patrimonio`, `/ferramentas`) funcionando
4. ✅ **Cockpit funcional** — Página inicial do B3 Opções Pro com layout consistente, áreas definidas e dados conectados
5. ✅ **Design System aplicado** — Tokens visuais, tipografia, cores, componentes reutilizáveis aplicados de maneira consistente em todo o frontend
6. ✅ **Assistente integrado** — Jarbas integrado aos serviços reais disponíveis (Hermes, Knowles, event_intelligence, event_verification)
7. ✅ **Gráficos conectados** — Gráficos (CandlestickChart, PayoffChart) conectados aos dados reais (ou fallback demo devidamente marcado)
8. ✅ **Desktop e Mobile validados** — Responsividade testada e aprovada em 5 breakpoints (375px, 768px, 1024px, 1440px, 1920px)
9. ✅ **Testes de regressão aprovados** — `npm test` passando com cobertura mínima 70%; todas as 19 rotas originais funcionando
10. ✅ **Não existirem erros críticos conhecidos** — Auditoría de segurança e estabilidade concluída sem bloqueadores
11. ✅ **Não houver perda de dados ou funcionalidades** — Todas as funcionalidades do projeto original preservadas e acessíveis
12. ✅ **Desempenho validado** — Tempo de carregamento inicial dentro dos limites definidos (<2s broadband, <5s mobile 3G)
13. ✅ **Documentação atualizada** — Todos os 12 documentos de `docs/missao-p3/` completos e revisados

---

## 6. Lista de Entregas da MISSÃO P3

### 6.1 Documentos Obrigatórios (12 arquivos)

```
docs/missao-p3/
01-auditoria-integral-frontend.md       ✅ Concluído (ETAPA ZERO)
02-inventario-modulos-funcionalidades.md ✅ Concluído (ETAPA ZERO)
03-diagnostico-ux-ui.md                  ✅ Concluído (ETAPA ZERO)
04-arquitetura-nova-navegacao.md         ✅ Concluído (ETAPA ZERO)
05-design-system.md                      ✅ Concluído (ETAPA ZERO)
06-arquitetura-cockpit.md                ✅ Concluído (ETAPA ZERO)
07-integracao-jarbas-hermes-voz.md       ✅ Concluído (ETAPA ZERO)
08-integracao-backend-e-agentes.md       ✅ Concluído (ETAPA ZERO)
09-plano-implementacao.md                ✅ Concluído (ETAPA ZERO)
10-testes-regressao.md                   ⏳ Pendente (Fase P3-F validação)
11-validacao-mobile-desktop.md           ⏳ Pendente (Fase P3-F validação)
12-relatorio-final.md                    ⏳ Pendente (Fase P3-H publicação)
```

### 6.2 Artefatos de Implementação

- `src/styles/dss-tokens.css` — Variáveis CSS do Design System (Fase P3-C)
- `src/contexts/ThemeContext.tsx` — Atualizado para usar tokens do DSS (Fase P3-C/P3-E)
- Componentes reestilizados usando tokens do DSS (Fase P3-D)
- Rotas navegacionais atualizadas (Fase P3-B/P3-D)
- Testes de regressão adicionados/atualizados (Fase P3-F)

### 6.3 Documentação de Apoio

- `docs/missao-p3/01-08` — Documentos de ETAPA ZERO (concluídos)
- `docs/missao-p3/09` — Plano de implementação (concluído)
- Histórico de mudanças e decisões tomadas durante a execução

---

## 7. Próximos Passos Imediatos

Baseado nesta planilha, os próximos passos são:

1. ✅ **ETAPA ZERO concluída** — Todos os 8 documentos de auditoria, inventário, diagnóstico, navegação, design system, cockpit, integração Jarbas/Hermes/voz e integração backend/agentes estão completos.

2. **Prosseguir para P3-B** — Aprovação do proprietário para iniciar a Fase de Arquitetura da Navegação.

3. **Checkpoint de decisão** — Após aprovação do proprietário em P3-B, prosseguir para P3-C (Design System) e sequência das fases.

4. **Se não houver autorização para prosseguir** — Manter estado consolidado das MISSÕES P0-P2.2-A com:
   - 203 testes unitários aprovados
   - Governança ativa com 5 capacidades proibidas bloqueadas
   - Timezone estabilizado (America/Sao_Paulo)
   - Authority matemática documentada e validada
   - Todos os artefatos documentados em `docs/missao-p3/01-08`

---

## 7. Controle de Versão e Autoria

| Versão | Data | Autor | Descrição |
|--------|------|-------|-----------|
| 1.0 | 2026-12-22 | opencode | Criação da MISSÃO P3 — ETAPA ZERO com 12 documentos planejados e iniciados |

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys. Todas as restrições operacionais do AGENTS.md são mantidas.*