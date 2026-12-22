# MISSÃO P3 — ETAPA ZERO: Arquitetura do Cockpit Financeiro

## 1. Introdução

Arquitetura da Central de Comando (Cockpit) do B3 Opções Pro. Este documento define a estrutura do ambiente principal do usuário, consolidando as funcionalidades existentes em poucos ambientes principais com navegação contextual, preservando toda a inteligência interna (Hermes, Legião, Knowles, agentes quantitativos).

**Data**: 2026-12-22
**Princípio**: Complexidade nos bastidores, simplicidade na experiência.

---

## 2. Visão Geral do Cockpit

O Cockpit é a página inicial do B3 Opções Pro, funcionando como o "painel de voo" de uma aeronave moderna: inúmeros sistemas trabalhando em coordenação perfeita, enquanto o usuário (piloto) recebe apenas as informações necessárias para tomada de decisão.

### 2.1 Filosofia

- **6 ambientes principais** — Dashboard/Central, Mercado, Oportunidades, Análise, Patrimônio, Ferramentas
- **Navegação contextual** — o contexto é sempre visível; usuário sabe onde está
- **Acesso permanente a Jarbas** — assistente integrado, não um módulo isolado
- **Inteligência consolidada** — resultados da Legião, Hermes e agentes aparecem de forma natural
- **Sem sobrecarga** — apenas informações relevantes para o contexto atual

---

## 3. Estrutura do Cockpit

### 3.1 Layout do Cockpit

O cockpit possui uma estrutura fixa com áreas definidas:

```
+==================================================================+
|  HEADER                                                              |
|  ├─ Identidade B3 Opções Pro                                         |
|  ├─ Busca Global (Ctrl+K/Cmd+K)                                       |
|  ├─ Notificações/Alertas                                              |
|  ├─ Ícone Jarbas (acesso rápido)                                      |
|  └─ Tema (Claro/Escuro)                                               |
+------------------------------------------------------------------+
|  ÁREA PRINCIPAL                                                       |
|  ├─ (Layout fluido — depende do ambiente ativo)                     |
|  └─ Cards, gráficos, listas — conforme o módulo ativo              |
+------------------------------------------------------------------+
|  ÁREA DE INTELIGÊNCIA                                                 |
|  ├─ Resumo do Hermes (highlight de agentes ativos)                    |
|  ├─ Eventos relevantes da Legião                                       |
|  └─ Teses em acompanhamento                                            |
+------------------------------------------------------------------+
|  ÁREA DE INTERAÇÃO                                                     |
|  ├─ Acesso rápido a detalhes sem sair da tela                        |
|  └─ Expandir/collapse cards e gráficos                                |
+==================================================================+
|  RODAPÉ                                                                 |
|  ├─ Atualização de dados | Versão | Ajuda                                       |
+==================================================================+
```

### 3.2 Áreas Definidas

#### 3.2.1 Cabeçalho (Header)

**Sempre visível** em todas as telas do cockpit.

**Conteúdo**:
- **Identidade**: "B3 Opções Pro" — logotipo e nome da plataforma
- **Busca Global**: Atalho Ctrl+K/Cmd+K — navegação contextual (busca por ticker, funcionalidade, agente)
- **Notificações/Alertas**: Contador de alertas estratégicos, eventos da Legião, sinais de mercado
- **Jarbas**: Ícone de acesso ao assistente — aberto em modal ou sidebar, nunca abandona a página
- **Tema**: Botão toggle claro/escuro — salva preferência no localStorage

**Comportamento**:
- Fixo no topo durante rolagem (sticky header)
- Altura consistente em todas as páginas (≈ 64px)
- Contraste adequado contra a área principal

#### 3.2.2 Área Principal

**O conteúdo varia conforme o ambiente ativo**:

| Ambiente | Conteúdo Área Principal |
|----------|-------------------------|
| **Central** | Visão resumida: indicadores de mercado, top oportunidades, alertas, ativos acompanhados |
| **Mercado** | Lista de ativos, filtros, pesquisador, gráfico de resumo do dia |
| **Oportunidades** | Scanner results, rankings, estratégias disponíveis, payoff summaries |
| **Análise** | Ficha detalhada do ativo: cotação, gregos, chain de opções, eventos, teses |
| **Patrimônio** | Carteira de posições, P&L, exposição por ativo, proventos, performance |
| **Ferramentas** | Calculadoras, configuráveis, exportadores, ajustes finos |

**Comportamento**:
- Lazy-loaded: apenas o ambiente necessário é carregado
- Transições sutis ao mudar de ambiente
- Estado de loading consistente com o Design System

#### 3.2.3 Área de Inteligência

**Sempre visível** (ou colapsável em mobile) — mostra a "inteligência operando nos bastidores".

**Conteúdo**:
- **Resumo do Hermes**: Quais agentes estão mais ativos hoje, quais oportunidades foram recentemente identificadas
- **Eventos da Legião**: Eventos econômicos, geopolíticos, corporativos relevantes
- **Teses em Acompanhamento**: Projetos de análise que ainda estão sendo validados ou monitorados
- **Indicadores de Atualização**: Quando os dados foram atualizados pela última vez, quais serviços estão ativos

**Comportamento**:
- Headline-level only — não sobrecarregar com detalhes técnicos
- Link para "Ver mais" que abre o ambiente correspondente (ex: clicar em "Agentes Ativos" → navega para /agentes ou destaca na sidebar)
- Atualizações em tempo real quando dados ao vivo estão disponíveis
- Conexão com `jarbasService` para exibir status do assistente

#### 3.2.4 Área de Interação

**Sempre visível** — controles de layout e interação.

**Conteúdo**:
- **Expandir/Collapse**: Botão para expandir gráficos para tela cheia ou collapase para modo compacto
- **Favoritos**: Selecionar indicadores favoritos que aparecem em destaque
- **Preferências**: Acesso rápido às preferências de exibição (sem abrir o menu de configurações completo)
- **Ajuda/Context**: Link para documentação rápida do que está sendo exibido

**Comportamento**:
- Persistência de preferências (layout salvo entre sessões)
- Acessível via keyboard (Tab navigation)
- Animações sutis durante expand/collapse

#### 3.2.5 Rodapé

**Sempre visível** — informações de suporte e contexto.

**Conteúdo**:
- **Atualização de Dados**: "Última atualização: há 2 minutos" ou "Dados demonstrativos" + link para explicação
- **Versão**: Número da versão da aplicação (ex: "v2.1.0")
- **Ajuda**: Link para ajuda rápida ou documentação
- **Contato**: Suporte ao usuário

---

## 4. Fluxos no Cockpit

### 4.1 Fluxo: Descoberta a Análise

1. **Usuário entra no Cockpit** (rota `/`)
2. **Área Central** mostra: mercado resumo, top 3 oportunidades, alertas ativos
3. **Área de Inteligência** mostra: quais agentes estão trabalhando, eventos relevantes
4. **Usuário clica em uma oportunidade** → navega para ambiente **Oportunidades**
5. **Usuário seleciona um ativo** → navega para ambiente **Mercado**, então **Análise** (`/mercado/:ticker`)
6. **Usuário quer aprofundar** → abre **Laboratório** (`/laboratorio`) para backtesting ou cenários
7. **Usuário gera relatório** → botão "Gerar Relatório" em qualquer ambiente cria relatório do contexto atual

**Pontos-Chave**:
- Contexto nunca perdido — "Voltar ao Resumo" sempre disponível no header
- Atalhos rápidos — busca global a qualquer momento (Ctrl+K/Cmd+K)
- Jarbas acessível em qualquer ponto — ícone fixo no header

### 4.2 Fluxo: Gestão de Patrimônio

1. **Usuário acessa Patrimônio** (via sidebar ou header)
2. **Área Principal** mostra: carteira de posições, P&L realizado/non-realized
3. **Área de Inteligência** mostra: exposição por ativo, risco consolidado, proventos vindouros
4. **Usuário clica em um ativo** → ficha detalhada (`/mercado/:ticker`) com análises daquele ativo específico
5. **Usuário quer ver proventos** → aba "Proventos" dentro do ambiente Patrimônio
6. **Usuário quer exportar** → botão "Exportar CSV/PDF" gera relatório da carteira

**Pontos-Chave**:
- Posição e proventos vistos juntos — impacto visualizado
- Risk exposure sempre visível — não precisa navegar para módulo separado
- Exportação contexto-aware — gera relatório do que está sendo visto

### 4.3 Fluxo: Cenário Avançado (Laboratório)

1. **Usuário acessa Laboratório** (via sidebar → "Análise" ou busca global)
2. **Área Principal** mostra: interface de simulação, seleção de estratégia, período de backtesting
3. **Área de Inteligência** mostra: agentes de risco ativos, eventos que podem impactar o cenário
4. **Usuário seleciona estratégia** e período → executa backtesting
5. **Resultados aparecem** → área principal substitui interface de simulação por gráficos de desempenho
6. **Usuário compara cenários** → pode abrir múltiplos cenários em abas dentro do mesmo ambiente
7. **Usuário sai para o cockpit** → botão "Voltar ao Cockpit" retorna ao ambiente anterior

**Pontos-Chave**:
- Ambiente avançado não intimida — entrada gradual do cockpit
- Agentes trabalhando em segundo plano — usuário vê indicadores de atividade
- Comparação de cenários dentro do mesmo ambiente — não abrir novas páginas desnecessárias

### 4.4 Fluxo: Assistente Jarbas em Contexto

1. **Usuário em qualquer ambiente** — clica no ícone do Jarbas no header
2. **Modal/sidebar abre** — sem abandonar a página atual
3. **Usuário faz pergunta** em linguagem natural: "O que está acontecendo com PETR4?"
4. **Jarbas responde** utilizando:
   - Dados de mercado atuais (marketService)
   - Análises de agentes (Hermes + Legião)
   - Memória financeira (Knowles)
   - Eventos relevantes (event_intelligence)
5. **Resposta apresentada** com:
   - Resumo da situação
   - Evidências e fontes
   - Horário da última atualização
   - Premissas e incertezas
   - Riscos identificados
   - Referências para aprofundamento (links diretos)
6. **Usuário abre análise** — clicando na referência direta → navega para o ativo/estratégia sem perder o contexto da conversa

**Pontos-Chave**:
- "Abandonar página" never necessário — modal/sidebar mantém contexto
- Respostas com fontes — usuário pode verificar a origem
- Integração profunda — usa Hermes, Knowles, agentes, eventos reais

---

## 5. Integração com Infraestrutura Interna

### 5.1 Hermes Central (Orquestração)

**Função no Cockpit**:
- Mostrar resumo de quais agentes estão mais ativos
- Indicadores de "inteligência operando"
- Consolidar respostas do assistente
- Controlar governança das 5 capacidades proibidas

**Integração**:
- Dados via `Hermes Central` — orquestração de especialidades
- Feed atualizado a cada X minutos (configurável)
- Visão discreta — não transforma cockpit em painel de monitoramento de agentes
- Mostrar identidade e responsabilidade quando usuário aprofundar

### 5.2 Legião de Agentes (Execução)

**Função no Cockpit**:
- Indicadores de quais agentes estão trabalhando no momento
- Especialidade em destaque quando relevante para o contexto atual
- Status `aguardando_backend`, `executando`, `pausado` como indicadores sutis

**Integração**:
- Via `legion` — orquestração da Legião
- Apenas mostram quando agregam valor ao usuário atual
- Ex: se usuário está olhando PETR4, agente de petroeleífera pode ser destacado
- Nunca: mostrar "todos os agentes executando" como painel de monitoramento

### 5.3 Knowles (Memória Financeira)

**Função no Cockpit**:
- Histórico de análises do usuário corrente
- Preferências de exibição salvas
- Contexto pessoal: "isto já foi analisado antes? quais foram as conclusões?"
- Personalização de indicadores favoritos

**Integração**:
- Via `Knowles` — memória financeira e histórico de conhecimento
- Dados que persistem entre sessões (preferências de tema, layout, favoritos)
- Contexto de análise: "última vez que PETR4 foi analisado, a tese era X, resultado foi Y"
- Personalização: usuário pode "marcar" análises como favoritas, que aparecem em destaque

### 5.4 Agentes Quantitativos (Cálculos)

**Função no Cockpit**:
- Fornecer resultados de cálculos sob demanda
- Payoff calculations, gregos, risco, probabilidade sob demanda

**Integração**:
- `calculatorService` — engine de cálculos matemáticos
- `blackScholes.ts` — implementação BSM
- `optionsMath.ts` — matemática de opções
- **Regra**: frontend consome resultados — nunca replica fórmulas
- Todos os cálculos passam pelos serviços autorizados

### 5.5 Event Intelligence & Event Verification

**Função no Cockpit**:
- Mostrar eventos econômicos e geopolíticos relevantes
- Separar claramente: CONFIRMED, UNDER_VERIFICATION, RUMOR, HYPOTHESIS, PROJECTION, OPINION
- Integrar com área de inteligência do cockpit

**Integração**:
- `core/strategic/event_intelligence.py` — 6 status de confirmação
- `core/strategic/event_verification.py` — verificação de eventos
- Área de inteligência do cockpit exibe eventos com status visível
- Usuário pode aprofundar → navega para ambiente relevante ou lê relatório

---

## 6. Estados de Dados no Cockpit

### 6.1 Estados de Carregamento

| Estado | Visual | Quando Aparenta |
|--------|--------|-----------------|
| `loading` | Spinner + skeleton cards | Durante fetch de dados assíncronos |
| `empty` | Message "Nenhum dado disponível" + CTA | Quando não há dados para exibir (ex: carteira vazia, nenhum evento) |
| `error` | Banner error + botão "Tentar Novamente" | Quando serviço falha — com alternativa de dados demo |

### 6.2 Estados de Dados Reais vs. Demonstrativos

| Indicador | Dados Reais | Dados Demonstrativos |
|-----------|-------------|----------------------|
| **Banner** | `SyncStatusBar` verde/clean | `DemoDataBanner` amarelo/alert |
| **Timestamp** | "Atualizado há 2 min" | "Dados simulados - fim de exemplo" |
| **Ícone** | ✅ Check verde | ⚠️ Ícone aviso amarelo |
| **Ação** | Dados podem ser usados para decisões | Avisado: "Dados simulados, não para decisões reais" |

### 6.3 Estados de Conectividade

- **Online**: Dados reais carregando, serviços ativos
- **Offline**: Modo degradado — dados últimos salvos exibidos, `OfflineIndicator` ativo
- **Metade**: Alguns serviços disponíveis, outros não — UI graceful degradation

---

## 7. Personalização no Cockpit

### 7.1 Indicadores Favoritos

- Usuário pode "marcar" até 5 indicadores como favoritos
- Favoritos aparecem em destaque na área central (Central de Comando)
- Salvos no `Knowles` — persistem entre sessões
- Acessível via botão "Personalizar" no header

### 7.2 Layout Salvo

- Organização da área principal salva por usuário
- Ex: usuário gosta de ver gráfico de payoff à esquerda, metridos à direita
- Persistência no `localStorage` ou `sessionStorage`
- Resetado se usuário limpar dados do navegador

### 7.3 Modo de Exibição

- **Modo Padrão**: Toda informação padrão aparecendo
- **Modo Resumido**: Apenas indicadores-chave, menos detalhes
- **Modo Expandido**: Todos os cards e gráficos visíveis (em telas maiores)
- Salvo por usuário, alterável a qualquer momento

---

## 8. Responsividade do Cockpit

### 8.1 Desktop (lg+ - 1280px+)

- Header fixo com todas as áreas visíveis
- Área principal com layout de 2 colunas possível
- Área de inteligência visível na lateral ou abaixo da área principal
- Área de interação como barra lateral direita colapsável
- Rodapé fixo

### 8.2 Tablet (md - 768px a 1279px)

- Header fixo, simplificado (busca + tema + jarbas, sem notificações detalhadas)
- Área principal: layout de 1 coluna, cards empilhados
- Área de inteligência: abaixo da área principal, full width
- Área de interação: collapse/expand no footer
- Rodapé full width

### 8.3 Mobile (sm - <768px)

- Header: ícone de menu "hambúrguer" → abre sidebar com navegação
- Área principal: cards empilhados verticalmente, gráficos com zoom touch
- Área de inteligência: acessível via "Ícone de Inteligência" no footer
- Área de interação: gestos de pinch-to-zoom, expand cards touch-friendly
- Rodapé: acessível via scroll para baixo

**Breakpoints Específicos**:
- `sm` (< 640px): mobile full-width, navegação hambúrguer
- `md` (640px - 1024px): tablet, algumas colunas possíveis
- `lg` (1024px+): desktop, layout completo de 2 colunas

---

## 9. Performance no Cockpit

### 9.1 Carregamento Inicial

- Apenas o ambiente inicial (Central/Dashboard) carrega imediatamente
- Outros ambientes carregados sob demanda (`React.lazy`)
- Service Worker cacheia assets estáticos (PWA)
- `manualChunks` separando charts, icons, react-vendor

**Meta**: Tempo de carregamento inicial < 2s em conexão broadband, < 5s em mobile 3G.

### 9.2 Atualização de Dados

- Polling intervalado ou WebSocket para cotações em tempo real
- Apenas os módulos relevantes são re-carregados quando dados mudam
- `NetworkOnly` para `/api/*` — nunca serve dado stale como real
- `SyncStatusBar` indica quando dados estão sendo atualizados

### 9.3 Memória e Recursos

- Components desmontados liberam listeners e intervals
- Gráficos destruídos antes de serem substituídos (prevent memory leaks)
- Lazy-loaded chunks não mantidos em memória se não usados há X minutos

---

## 10. Segurança no Cockpit

### 10.1 Proteção de Rotas

- Todas as rotas protegidas por autenticação (guardas do React Router)
- Rotas sensíveis (agentes, configurações) exigem perfil adequado
- Session timeout → logout automático com aviso prévio

### 10.2 Dados Sensíveis

- Nunca exibir credenciais ou chaves de API no frontend
- Dados de carteira sensíveis exibidos apenas em áreas autenticadas
- Dados de demonstração sempre claramente marcados

### 10.3 Exposição de API

- `apiClient` com interceptors — todas as chamadas passam por validação
- `NetworkOnly` no Service Worker para `/api/*` — nenhum dado cacheado como tempo real
- Headers de autenticação automatically adicionados pelo client

### 10.4 Logs e Auditoria

- Logs de navegação (quais ambientes foram acessados, quando)
- Logs de ações do usuário (filtros aplicados, dados exportados, relatórios gerados)
- Logs de eventos de inteligência (quais eventos foram exibidos, origem)
- **Dados**: nunca enviar dados de usuário identificáveis nos logs

---

## 11. Accessibility no Cockpit

### 11.1 Navegação por Teclado

- `Tab` navega entre áreas interativas: header → área principal → área de inteligência → área de interação → footer
- `Shift+Tab` navega reversamente
- `Enter` ativa botões, links, selects
- `Escape` fecha modais, dropdowns, abrevias
- `Ctrl+K/Cmd+K` foca imediatamente na busca global (qualquer tela)
- `Foco visível` em todos os componentes interativos (outline with `var(--color-primary)`)

### 11.2 Leitores de Tela

- Todo o conteúdo dinâmico anunciado adequadamente
- Áreas de cockpit têm `aria-label` descritivas:
  - `aria-label="Área principal do cockpit - indicadores de mercado"`
  - `aria-label="Área de inteligência - resumo da Legião"`
  - `aria-label="Área de notificações e alertas"`
- Mudanças de estado anunciadas (ex: "novo alerta disponível", "dados atualizados")
- Charts têm descrições textuais resumidas

### 11.3 Contraste

- Todas as cores do Design System validadas contra WCAG AA
- Texto sobre fundo: mínimo 4.5:1
- Texto grande (18pt+): mínimo 3:1
- Elementos interativos: border/foco com contraste mínimo 3:1

### 11.4 Redução de Movimento

- Respeitar `prefers-reduced-motion`
- Animações de tema têm alternativa static
- Spinners/loaders têm estado fixo quando reduced motion ativo
- Transições de rota podem ser desativadas se usuário preferir

---

## 12. Plano de Implementação do Cockpit

### 11.1 Fase A — Estrutura Básica (P3-D)

- Criar layout do cockpit com as 6 áreas definidas (header, áreas principais, inteligência, interação, footer)
- Implementar navegação entre os 6 ambientes principais
- Integrar header fixo com busca global e tema
- Conectar área de inteligência com Hermes + Legião services
- Implementar Jarbas modal/sidebar de acesso rápido

### 11.2 Fase B — Conteúdos por Ambiente (P3-D)

- Popular cada ambiente com as funcionalidades mapeadas no inventário (Documento 02)
- Integrar cards, gráficos e componentes do Design System (Documento 05)
- Implementar estados de loading, empty, error em todos os ambientes
- Conectar dados reais vs. demonstrativos com banners adequados

### 11.3 Fase C — Integração Interna (P3-E)

- Integrar Knowles para persistência de preferências do usuário
- Conectar Hermes Central para resumos inteligentes
- Integrar Legião agentes como indicadores sutis
- Conectar event_intelligence e event_verification na área de inteligência
- Implementar calculadora service para payoff/griegos sob demanda

### 11.3 Fase D — Personalização e Polishing (P3-F)

- Implementar favoritos e layout salvo por usuário
- Testes de responsividade em todas as resoluções (375px a 1440px+)
- Testes de acessibilidade (axe, manual keyboard navigation)
- Performance testing: carregamento, memory leaks, atualização de dados
- Refinamento de microinterações, tooltips, feedbacks

### 11.4 Fase E — Validação e Deploy (P3-H)

- Testes de regressão em todas as 19 rotas originais + novas rotas do cockpit
- Testes de usabilidade com usuários internos
- Feedback loop — ajustes baseados em uso real
- Deploy com monitoramento dos primeiros dias
- Documentação final do cockpit para usuários e equipe

---

## 12. Mapeamento Final: Cockpit x Módulos Originais

| Ambiente do Cockpit | Módulos Originais Compatíveis | Funcionalidades Preservadas |
|--------------------|-------------------------------|-----------------------------|
| **Central** (/) | Dashboard | Visão de mercado, indicadores, oportunidades |
| **Mercado** | Rastreador, Universo, Ativos | Cotações, filtros, monitoramento |
| **Oportunidades** | Scanner, Rankings, Estratégias | Scanner, rankings, payoff, estratégias |
| **Análise** | Análise de Ativo | Ficha detalhada por ticker, gregos, eventos |
| **Patrimônio** | Carteira, Dividendos | Posições, proventos, desempenho |
| **Ferramentas** | Calculadoras | Calculadoras financeiras, exportadores |
| **Laboratório** | Laboratório, Backtesting | Simulação, backtesting, cenários |
| **Jarbas** | Jarbas IA | Assistente conversacional (acesso rápido) |
| **Agentes** | Agentes da Legião | Visão técnica discreta (via busca) |
| **Configurações** | Configurações | Tema, preferências (em submenu) |

**Total**: Todas as 19 rotas originais e todas as funcionalidades são preservadas, reorganizadas em 6 ambientes principais + acessos rápidos.

---

## 13. Próximos Passos

1. ✅ **Inventário módulos** — concluído (Documento 02)
2. ✅ **Diagnóstico UX/UI** — concluído (Documento 03)
3. ✅ **Arquitetura navegação** — concluído (Documento 04)
4. ✅ **Design System** — concluído (Documento 05)
5. ✅ **Arquitetura Cockpit** — concluído (Documento 06)
6. ⏳ **Integração Jarbas/Hermes** — serviço e interface (Documento 07 pendente)
7. ⏳ **Integração Backend/Agentes** — serviços reais (Documento 08 pendente)
8. ⏳ **Plano Implementação** — fases P3-A a P3-I (Documento 09 pendente)
9. ⏳ **Testes Regressão** — validar todas as 19 rotas ainda funcionam
10. ⏳ **Validação Mobile/Desktop** — testar em todas as resoluções

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*