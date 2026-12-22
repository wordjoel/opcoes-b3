# MISSÃO P3 — ETAPA ZERO: Arquitetura da Nova Navegação

## 1. Introdução

Proposta de reorganização da navegação do frontend do B3 Opções Pro, baseada no inventário da ETAPA ZERO e no diagnóstico UX/UI. O objetivo é criar uma experiência mais intuitiva, reduzir a profundidade de navegação e agrupar funcionalidades relacionadas, preservando todas as capacidades existentes.

**Data**: 2026-12-22
**Princípio**: Complexidade nos bastidores, simplicidade na experiência.

---

## 2. Princípios de Reorganização

1. **Preservar todas as funcionalidades** — nenhum módulo será removido ou desativado
2. **Reduzir profundidade** — minimizar cliques para alcançar funcionalidades principais
3. **Agrupar por contexto** — funcionalidades relacionadas devem estar no mesmo ambiente
4. **Busca global como ponte** — `Ctrl+K/Cmd+K` como navegação rápida entre módulos
5. **Consistência across breakpoints** — navegação semelhante em desktop, tablet, mobile
6. **Contexto sempre visível** — usuário deve saber em que módulo/ambiente está
7. **Não eliminar, reorganizar** — todas as capacidades permanecem, apenas mudam de lugar

---

## 3. Proposta de Novos Ambientes Principais

Baseada na análise dos 19 módulos existentes, propõe-se a reorganização em **6 ambientes principais**:

### 3.1 Central de Comando (Home)

**Rota**: `/` (mantida)
**Anteriormente**: Dashboard

**Funcionalidades Consolidadas**:
- Visão geral do mercado (indicadores Ibovespa)
- Ativos acompanhados com variação rápida
- Oportunidades identificadas pela Legião
- Alertas estratégicos relevantes
- Exposição e riscos consolidados
- Eventos econômicos e geopolíticos recentes
- Resumo das análises da Legião (highlight dos agentes mais ativos)
- Indicadores de atualização de dados

**Objetivo**: Página inicial que permite ao usuário compreender rapidamente o estado do mercado e os acontecimentos mais importantes, sem precisar navegar inicialmente.

---

### 3.2 Mercado e Ativos

**Rotas**: 
- `/mercado` (novo — unifica universo + rastreador)
- `/ativos/:ticker` (mantida — análise detalhada)
- `/universo` (integrado no fluxo, não como módulo isolado inicial)

**Funcionalidades Consolidadas**:
- Universo B3 (antes `/universo`)
- Rastreador de Ativos (antes `/rastreador`)
- Pesquisa e filtros de ativos
- Monitoramento de cotações
- Acesso rápido para análise detalhada (`/ativos/:ticker`)

**Objetivo**: Unificar a experiência de rastreador e universo em um ambiente coeso. O usuário entra no "mercado" e pode filtrar/selecionar ativos sem mudar de contexto radicalmente.

**Mapeamento de Rotas Atuais → Novas**:
- `/universo` → integrado em `/mercado` (acesso via abas ou submenu)
- `/rastreador` → integrado em `/mercado` (botão "Rastrear" no header)

---

### 3.3 Oportunidades e Estratégias

**Rotas**:
- `/oportunidades` (novo — une scanner + rankings + estratégias)
- `/estrategias` (mantida, mas reorganizada)

**Funcionalidades Consolidadas**:
- Scanner de oportunidades (antes `/scanner`)
- Rankings de ativos e estratégias (antes `/rankings`)
- Catálogo de estratégias (antes `/estrategias`)
- Análise de payoff e probabilidade
- Filtros e triagem por critérios

**Objetivo**: Consolidar todas as funcionalidades de "o que posso operar" em um único ambiente. O usuário explora oportunidades, vê rankings e seleciona estratégias sem mudar de módulo principal.

**Mapeamento de Rotas Atuais → Novas**:
- `/scanner` → integrado em `/oportunidades` (aba "Scanner")
- `/rankings` → integrado em `/oportunidades` (aba "Rankings")
- `/estrategias` → mantida como aba principal em `/oportunidades` ou rota secundária

---

### 3.4 Laboratório de Análise

**Rota**: `/laboratorio` (mantida, mas com novo contexto)

**Funcionalidades**:
- Simulação e backtesting (antes completo)
- Testes de hipóteses
- Cenarios de mercado
- Análises quantitativas
- Comparação de estratégias
- Estudos de volatilidade
- Validação de teses
- Aprendizado histórico

**Objetivo**: Manter como ambiente avançado para usuários que desejam aprofundar análises. Diferente de "oportunidades" (foco em triagem), este é foco em simulação e validação.

**Mapeamento de Rotas Atuais → Novas**:
- `/laboratorio` → mantida como rota principal (agrupada sob "Análise Avançada" no header)
- `/backtesting` → integrada dentro do laboratório (aba específica)

---

### 3.5 Patrimônio e Proventos

**Rotas**:
- `/patrimonio` (novo — une carteira + proventos)
- `/dividendos` (integrado no fluxo, não como módulo isolado inicial)

**Funcionalidades Consolidadas**:
- Gestão de carteira (antes `/carteira`)
- Dividendos e proventos (antes `/dividendos`)
- Exposição por ativo
- Desempenho consolidado
- Alocação de ativos
- Proventos recebidos e projetados

**Objetivo**: Unificar carteira e dividendos em um ambiente patrimonial. O usuário vê posições e proventos juntos, entendendo como os proventos impactam a carteira geral.

**Mapeamento de Rotas Atuais → Novas**:
- `/carteira` → integrado em `/patrimonio` (aba principal)
- `/dividendos` → integrado em `/patrimonio` (aba "Proventos" ou subitem)

---

### 3.6 Ferramentas e Configurações

**Rotas**:
- `/ferramentas` (novo — reúne calculadoras + outras ferramentas)
- `/configuracoes` (mantida, mas com novo contexto)

**Funcionalidades Consolidadas**:
- Calculadoras financeiras (antes `/calculadoras`)
- Preferências e configurações do usuário (antes `/configuracoes`)
- Tema claro/escuro
- Configurações de assistente (Jarbas)
- Gerenciamento de conta

**Objetivo**: Manter ferramentas e configurações em um espaço secundário, não ocupando posições de destaque na navegação principal. A calculadora, por exemplo, pode ser acessada contextual dentro das análises.

**Mapeamento de Rotas Atuais → Novas**:
- `/calculadoras` → integrado em `/ferramentas` (aba principal)
- `/configuracoes` → mantida como rota de perfil (ainda acessível, mas não no header principal)

---

### 3.7 Assistente Jarbas

**Rota**: `/jarbas` (mantida, com nova posição)

**Funcionalidades**:
- Conversação em linguagem natural
- Histórico de conversas
- Acesso a análises e ativos mencionados

**Posicionamento**: Acesso permanente via ícone no header (sempre visível), não como módulo de navegação principal. Permite abrir o assistente sem abandonar a página atual.

---

### 3.8 Agentes da Legião

**Rota**: `/agentes` (mantida, com nova posição secundária)

**Funcionalidades**:
- Visão da Legião de agentes especializados
- Status de execução e especialidade

**Posicionamento**: Ambiente técnico discreto, acessível via header ou busca global, mas não ocupando posição permanente na navegação principal. Mostrar informações sobre atividade dos agentes somente quando agregarem valor ao usuário.

---

## 4. Novo Mapeamento de Rotas

### 4.1 Tabela de Mapeamento Completo

| Rota Atual | Novo Ambiente | Nova Rota Sugerida | Tipo de Mudança |
|------------|---------------|--------------------|-----------------|
| `/` | Central de Comando | `/` | Manter (home) |
| `/rastreador` | Mercado e Ativos | `/mercado` (integrado) | Reorganização |
| `/universo` | Mercado e Ativos | `/mercado` (integrado) | Reorganização |
| `/scanner` | Oportunidades e Estratégias | `/oportunidades` (aba) | Reorganização |
| `/ativos` | Mercado e Ativos | `/mercado/:ticker` (redirecionamento) | Melhoria |
| `/ativos/:ticker` | Mercado e Ativos | `/mercado/:ticker` (mantida) | Manter |
| `/estrategias` | Oportunidades e Estratégias | `/oportunidades/estrategias` (aba) | Reorganização |
| `/rankings` | Oportunidades e Estratégias | `/oportunidades/rankings` (aba) | Reorganização |
| `/dividendos` | Patrimônio e Proventos | `/patrimonio/proventos` (aba) | Reorganização |
| `/calculadoras` | Ferramentas e Configurações | `/ferramentas/calculadoras` (aba) | Reorganização |
| `/laboratorio` | Laboratório de Análise | `/laboratorio` (mantida, com ajuste) | Ajuste de agrupamento |
| `/carteira` | Patrimônio e Proventos | `/patrimonio/carteira` (aba) | Reorganização |
| `/risco` | Central de Comando / Oportunidades | Integração em módulos relevantes | Consolidar |
| `/backtesting` | Laboratório de Análise | `/laboratorio/backtesting` (aba) | Reorganização |
| `/monitoramento` | Central de Comando | Dashboard integrando alerts | Melhoria |
| `/jarbas` | Assistente (acesso permanente) | Ícone no header (sempre visível) | Posicionamento |
| `/agentes` | Técnica discreta | Busca global / header (opcional) | Reduzir prominence |
| `/relatorios` | Qualquer módulo (gerar a partir da análise) | Botão em módulos relevantes | Consolidar |
| `/configuracoes` | Ferramentas e Configurações | `/ferramentas/configuracoes` (aba) | Reorganização |
| `/lite` | PWA Enxuta | Mantida como rota alternativa | Manter |

### 4.2 Nova Estrutura de Navegação Principal (Desktop - Sidebar)

**Header (sempre visível)**:
- Identidade B3 Opções Pro
- Busca Global (Ctrl+K/Cmd+K)
- Notificações/Alertas
- Ícone Jarbas (acesso rápido)
- Tema (Claro/Escuro)

**Sidebar (Desktop lg+)** — 5 itens principais (reduzido de 14):

1. **Central** — Página inicial com visão consolidada
2. **Mercado** — Ativos, universo, rastreador
3. **Oportunidades** — Scanner, rankings, estratégias
4. **Análise** — Laboratório, backtesting, risco
5. **Patrimônio** — Carteira, dividendos, posições

**Links Complementares (acessíveis via header ou footer)**:
- Ferramentas (calculadoras)
- Configurações
- Relatórios (gerados a partir dos módulos)
- Agentes (modo técnico discreto)

### 4.3 Nova Estrutura de Navegação Mobile (MobileNav)

**Itens Principais (5 itens — mantidos mas reorganizados)**:

1. **Central** — Dashboard resumido
2. **Mercado** — Ativos e cotações
3. **Oportunidades** — Scanner rápido
4. **Patrimônio** — Posições e proventos
5. **Mais** — Dropdown com: Ferramentas, Configurações, Agentes, Relatórios

**Busca Global**: Sempre visível via ícone de lupa no header (Ctrl+K/Cmd+K).

---

## 5. Fluxos de Navegação Reorganizados

### 5.1 Fluxo Típico: De Descoberta a Análise

**Antigo**: `/` → `/scanner` → `/ativos/:ticker` → `/laboratorio` → `/backtesting` → `/relatorios`

**Novo**: `Central` → `Oportunidades` (selecionar oportunidade) → `Mercado` (selecionar ativo) → `Análise` (abrir ficha do ativo) → `Laboratório` (backtesting se desejar) → `Relatório` (gerar a partir dos resultados)

**Melhoria**: Redução de etapas, contexto mantido visualmente, atalhos diretos.

### 5.2 Fluxo: Análise de Ativo Isolado

**Antigo**: `/ativos/:ticker` (isolado)

**Novo**: Acessado a partir de qualquer módulo via "Selecionar Ativo" ou busca global. O contexto do módulo anterior é preservado ou o usuário pode "voltar ao resumo" com um clique.

**Melhoria**: Ativo pode ser selecionado a partir de scanner, ranking, relatório ou menção do Jarbas, sem precisar navegar de volta ao dashboard.

### 5.3 Fluxo: Usuário Avançado / Técnico

**Antigo**: Acesso direto a `/agentes`, `/backtesting`, `/laboratorio`, `/relatorios` como módulos isolados.

**Novo**: Acessíveisvia `Análise` menu ou busca global. O usuário avançado sabe onde encontrar, mas a interface não intimida usuários novos.

**Melhoria**: Preservar acesso total para usuários avançados, enquanto a interface permanece simples para usuários casuais.

---

## 6. Busca Global como Navegação Contextual

**Atual**: `Ctrl+K/Cmd+K` — navegação imediata para `/ativos/:ticker` ou envio para `/rastreador?q=`

**Melhoria Proposta**:

1. **Resultados contextualizados** — ao buscar um ticker, mostrar quick-view com dados relevantes
2. **Busca por funcionalidade** — digitar "rankings", "calculadora", "gráfico payoff" leva ao módulo adequado
3. **Atalho por prefixo** — `/s` para scanner, `/p` para payoff, `/r` para relatório
4. **Histórico de buscas** — últimas 5 buscas salvas para acesso rápido

**Exemplo**:
- Usuário digita "PETR4" → mostra quick-view: cotação, variação, botão "Ver Análise Completa" → leva a `/mercado/PETR4` ou `/ativos/PETR4`
- Usuário digita "ranking volume" → filtro direto ao Rankings no ambiente Oportunidades

---

## 7. Consolidação de Links Complementares

Links que estavam espalhados agora têm locais definidos:

| Link Anterior | Novo Local |
|--------------|------------|
| Análise de Ativos | Dentro de Mercado (aba "Análise Rápida") |
| Gestão de Risco | Dentro de Análise (aba "Risco" no laboratório) |
| Monitoramento | Central de Comando (área de alerts) |
| Relatórios | Botão em cada módulo (gerar relatório do contexto atual) |
| Configurações | Ferramentas e Configurações (aba lateral) |
| Agentes | Acesso via busca global ou footer (modo técnico) |

---

## 8. Benefícios da Reorganização

### 8.1 Para o Usuário Novo

- **Menus mais simples** — 5 itens principais ao invés de 14
- **Contexto claro** — sempre sabe em que ambiente está
- **Atalhos diretos** — busca global resolve o que não está no menu
- **Menus de profundidade reduzida** — principais funcionalidades em 1-2 cliques

### 8.2 Para o Usuário Avançado

- **Atalhos por prefixo** — power users podem navegar rapidamente
- **Acesso direto a funcionalidades** — todos os módulos ainda disponíveis
- **Personalização** — pode reorganizar próprias preferências
- **Ferramentas avançadas** — laboratório, backtesting, agentes ainda plenamente acessíveis

### 8.3 Para a Manutenção

- **Menor complexidade de navegação** — 5 rotas principais em vez de 19 aparentes
- **Componentes reutilizáveis** — mesma estrutura em desktop/mobile
- **Fácil adicionar novas funcionalidades** — novas abas em módulos existentes
- **Testes mais focados** — fewer routes to test for core flows

---

## 9. Riscos e Mitigações

### 9.1 Risco: Usuário Familiar Se Perder

**Mitigação**:
- Manter rótulos familiares (Central, Mercado, Oportunidades em vez de nomes novos)
- Forçar busca global como "rede de segurança" — usuário sempre pode digitar o que procura
- Mantém rótulos antigos como aliases ou redirecionamentos por algum tempo

### 9.2 Risco: Loss of Direct Access

**Mitigação**:
- Todos os 19 módulos originais permanecem acessíveis
- Documentar os novos mapeamentos claramente
- Manter atalhos de teclado (se houver) funcionando
- Transição gradual: novo layout coexiste com old por algumas versões

### 9.3 Risco: Mobile Experience Regress

**Mitigação**:
- MobileNav testado em múltiplas resoluções durante a transição
- Manter os 5 itens principais consistentes entre desktop e mobile
- Testes de usabilidade em dispositivos reais antes de finalizar

---

## 10. Plano de Implementação da Navegação

### 10.1 Fase 1 — Documentação e Planejamento (ETAPA ZERO)

- ✅ Inventário de módulos concluído
- ✅ Diagnóstico UX/UI concluído
- ✅ Proposta de arquitetura de navegação documentada (este documento)
- ✅ Matriz de mapeamento de rotas criada

### 10.2 Fase 2 — Implementação Incremental (P3-D)

- Implementar nova estrutura de rotas em React Router
- Manter rotas antigas funcionando (redirecionamentos)
- Atualizar Sidebar e MobileNav para novo layout
- Implementar busca global aprimorada
- Testes de regressão em todas as 19 rotas originais

### 10.3 Fase 3 — Validação e Ref (P3-F)

- Testes de usabilidade em desktop, tablet, mobile
- Testes de regressão funcionalmente (todas as funcionalidades ainda acessíveis?)
- Feedback de usuários internos sobre nova navegação
- Ajustes de labels, redirecionamentos e microinterações

### 10.4 Fase 4 — Publicação (P3-H)

- Deploy com nova estrutura de navegação
- Documentação atualizada para usuários
- Monitoramento de feedback nos primeiros dias

---

## 11. Resumo das Mudanças

| Aspecto | Antigo | Novo |
|---------|--------|------|
| **Itens Sidebar** | 14 módulos | 5 ambientes principais |
| **Itens MobileNav** | 5 itens + links complementares | 5 itens + "Mais" dropdown |
| **Rotas Principais** | 19 rotas aparentes | 6 ambientes (com sub-rotas) |
| **Busca Global** | Navegação para ativo/ticker | Navegação contextual (funcionalidade + ativo) |
| **Links Complementares** | Espalhados pelo header/footer | Agrupados por contexto (ferramentas, config, relatórios) |
| **Profundidade Média** | 2-4 cliques para funcionalidades comuns | 1-2 cliques para funcionalidades principais |
| **Contexto do Usuário** | Pode se perder em módulos isolados | Sempre sabe ambiente atual + pode voltar ao resumo |

---

## 12. Próximos Passos

1. ✅ **Inventário módulos** — concluído (Documento 02)
2. ✅ **Diagnóstico UX/UI** — concluído (Documento 03)
3. ✅ **Arquitetura navegação** — concluído (Documento 04)
4. ⏳ **Design System** — tokens visuais, tipografia, cores (Documento 05)
5. ⏳ **Arquitetura Cockpit** — estrutura do ambiente principal (Documento 06)
6. ⏳ **Integração Jarbas/Hermes** — serviço e interface (Documento 07)
7. ⏳ **Integração Backend/Agentes** — serviços reais (Documento 08)
8. ⏳ **Plano Implementação** — fases P3-A a P3-I (Documento 09)
9. ⏳ **Testes Regressão** — validar todas as 19 rotas ainda funcionam
10. ⏳ **Validação Mobile/Desktop** — testar em todas as resoluções

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*