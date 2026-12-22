# MISSÃO P3 — ETAPA ZERO: Diagnóstico de UX/UI

## 1. Introdução

Diagnóstico completo da experiência de usuário e interface do frontend do B3 Opções Pro. Este documento analisa usabilidade, acessibilidade, visual e interações do sistema atual, identificando pontos fortes e áreas de melhoria para o redesign.

**Data**: 2026-12-22
**Metodologia**: Inspeção heurística, análise de usabilidade e revisão de padrões de design financeiro.

---

## 2. Princípios de Avaliação

Os seguintes princípios orientam o diagnóstico:

1. **Complexidade nos bastidores, simplicidade na experiência** — o usuário não deve ver a infraestrutura interna
2. **Inteligência acessível** — análises poderosas devem ser compreensíveis
3. **Consistência visual** — comportamento e aparência consistentes em todo o sistema
4. **Responsividade verdadeira** — experiência otimizada em desktop, notebook, tablet, mobile
5. **Transparência de dados** — claro quando são dados reais vs. demonstrativos
6. **Explicabilidade** — a origem da inteligência deve ser rastreável
7. **Performance como feature** — carregamento rápido é parte da experiência

---

## 3. Arquitetura de Informação

### 3.1 Hierarquia Visual Atual

**Pontos Fortes**:
- Sidebar desktop claramente organiza 14 módulos por categoria
- Pesquisa global (Ctrl+K/Cmd+K) bem destacada no header
- MetricCard e DataStateView proporcionam estados claros (loading, error, empty)
- PayoffChart e CandlestickChart têm aparência financeira consistente

**Áreas de Melhoria**:
- Hierarquia entre módulos poderia ser mais evidente (todos têm peso visual similar)
- Área de destaque para "inteligência" da Legião não é óbvia para novos usuários
- Transição entre modo demo e modo real poderia ser mais suave

### 3.2 Navegação e Fluxo

**Pontos Fortes**:
- Busca global imediata (Ctrl+K/Cmd+K) — atalho poderoso
- Navegação lateral consistente em desktop
- MobileNav fornece acesso rápido em mobile
- Rota `/ativos/:ticker` reutiliza componente pai de forma eficaz

**Áreas de Melhoria**:
- Profundidade de navegação — alguns módulos exigem muitos cliques para alcançar funcionalidades secundárias
- Rota `/lite` (PWA enxuta) não está conectada ao menu principal de forma óbvia
- Links complementares (Análise de Ativos, Gestão de Risco, Monitoramento, Relatórios) estão espalhados

### 3.3 Flujo de Trabalho Típico do Usuário

Fluxo identificado: `Dashboard` → `Scanner` → `Análise de Ativo` → `Estratégia` → `Backtesting` → `Relatório`

**Oportunidades**:
- Encurtar caminho para usuários frequentes
- Permitir "pular etapas" baseado no perfil do usuário
- Criar atalhos para fluxos mais comuns

---

## 4. Visual Design (Design System Atual)

### 4.1 Paleta de Cores

**Cores Atuais (Tailwind)**:
- `slate-50` a `slate-900` (cinzas)
- `gray-50` a `gray-900` (cinzas neutros)
- `blue-50` a `blue-900` (azuis)
- `green-50` a `green-900` ( verdes)
- `red-50` a `red-900` (vermelhos)
- `amber-50` a `amber-900` (âmbar)

**Avaliação**:
- ✅ Paleta coerente e profissional
- ✅ Cores de estado consistentes (verde = positivo, vermelho = risco, âmbar = alertas)
- ⚠️ Pode sofrer com contraste em waylights/low vision — verificar razões de contraste
- ⚠️ Ausência de paleta oficial documentada — cores definidas via Tailwind classes, não token

**Sugestões**:
- Definir tokens de cor formais (--color-navy, --color-petrol, --color-amber, etc.)
- Criar paleta específica para finanças: verdes controlados, vermelhos moderados
- Evitar verdes/muitos vermelhos em excesso (posso parecer sinalização financeira simplista)

### 4.2 Tipografia

**Fonte Atual**:
- Fonte default do Tailwind (provavelmente Inter ou similar)
- Tamanhos baseados em escala escala `text-xs` a `text-4xl`
- Números financeiros formatados em `utils/formatters.ts` (formato PT-BR)

**Avaliação**:
- ✅ Fonte legível em todas as telas
- ✅ Escala hierárquica funcional
- ⚠️ Números tabulares não são padronizados em todos os componentes
- ⚠️ Tamanho mínimo em mobile poderia ser maior para acessibilidade

**Sugestões**:
- Definir escala tipográfica formal (--font-size-xs a --font-size-3xl)
- Padronizar números tabulares (.tabular-nums) em componentes de valor
- Garantir tamanho mínimo de 16px em body para readability

### 4.3 Componentes Visuais

| Componente | Avaliação | Melhoria Sugerida |
|------------|-----------|-------------------|
| `AppShell` | Boa estrutura, mas sidebar pode ser estreita em telas lg+ | Considerar width responsivo ou collapse em mobile |
| `Sidebar` | 14 módulos em sidebar — pode sobrecarregar | Agrupar por categorias, adicionar indicadores de atividade |
| `MobileNav` | 5 itens — adequado para mobile | Considerar expansão para mais itens em tablets |
| `MetricCard` | Boa formatação de métricas | Adicionar indicadores de variação (▲/▼) consistentes |
| `CandlestickChart` | Gráficos de velas financeiras | ✅ Already well implemented |
| `PayoffChart` | Gráfico payoff de opções | ✅ Already well implemented |
| `DataStateView` | Estados loading/error/empty | ✅ Well implemented |
| `GlobalAssetSearch` | Busca global — atalho poderoso | Considerar resultados em tempo real |
| `OfflineIndicator` | Indicador de conectividade | ✅ Well implemented |
| `PWAInstallButton` | Botão PWA | ✅ Well implemented |
| `SyncStatusBar` | Barra sincronização | ✅ Well implemented |

### 4.4 Responsividade

**Desktop (lg+)**:
- ✅ Sidebar lateral completa
- ✅ 2-3 colunas de conteúdo possíveis
- ✅ Gráficos com largura adequada
- ✅ Tabelas com scroll horizontal quando necessário

**Tablet (md)**:
- ⚠️ Sidebar pode ser comprimida
- ⚠️ Layout de 2 colunas possível em alguns componentes
- ⚠️ Tabelas podem overflow

**Mobile (sm)**:
- ✅ MobileNav com 5 itens principais
- ✅ Pesquisa global sempre acessível (Ctrl+K/Cmd+K)
- ✅ Cards empilhados verticalmente
- ⚠️ Tabelas podem ultrapassar tela — necessidade de scroll horizontal
- ⚠️ Gráficos podem precisar de zoom/pan touch-friendly

**Principais Quebras Identificadas**:
1. Tabelas em mobile — necessitam de versão "compacta" ou card view
2. Sidebar em tablet — necessidade de toggle menu
3. Gráficos touch — necessidade de zoom/pan gestos

### 4.5 Acessibilidade

**Pontos Fortes**:
- `aria-hidden` usado apropriadamente em loaders
- `color` contrastFollowing guidelines tailwind
- `alt` text em ícones lucide-react
- foco visível em componentes interativos

**Áreas de Melhoria**:
1. **Contraste de cores** — verificar razões formais (WCAG AA/AAA)
2. **Labels de formulário** — alguns inputs poderiam ter labels mais explícitas
3. **Navegação por teclado** — verificar tab order em todos os módulos
4. **Screen readers** — alguns componentes dinâmicos poderiam anunciar melhor mudanças de estado
5. **Focus trap** — modais e popovers poderiam prender foco inadequadamente

**Ações Imediatas**:
- Executar `npm run lint` + verificação de contraste
- Auditar tab order em páginas críticas (Dashboard, AssetAnalysis, Scanner)
- Garantir que modais tenham `aria-modal` e `role="dialog"` adequados

---

## 6. Interatividade e Microinterações

### 6.1 Estados de Interface

**Estados Identificados**:
- Default/normal
- Hover (em links, buttons, cards)
- Focus (tab navigation)
- Loading (spinners, skeleton loaders)
- Error (estado de falha com retry)
- Empty (dados não disponíveis)
- Success (confirmação de ação)
- Disabled (estado desabilitado)

**Avaliação**:
- ✅ Loading states presentes em maioria dos componentes assíncronos
- ✅ States de error com mensagens descritivas
- ⚠️ States de empty poderiam ser mais orientadoras (ex: "Nenhum ativo encontrado" vs. "Nenhum dado disponível")
- ⚠️ Estados de sucesso poderiam ser mais visíveis (ex: after scanner filter)

### 6.2 Microinterações

**Identificadas**:
- Hover effects em buttons e links
- Transições de rota (fade em React.lazy)
- Animações de loader (Loader2 lucide)
- Toggle ativo/inativo em toggles de tema
- Feedback de busca global (resultados aparecem em tempo real)

**Oportunidades**:
- Tooltips explicativos em icons e icons complexos
- Indicadores de progresso em backtesting/laboratório
- Estados de "saving preferences" com animação discreta
- Feedback haptico (considerar para mobile)

### 6.3 Feedback do Usuário

**Identificados**:
- Notificações de sucesso/erro (toast patterns)
- Indicadores de carregamento global
- Status bar de sincronização (SyncStatusBar)
- Banner de dados demonstrativos (DemoDataBanner)

**Oportunidades**:
- Notificações contextuais (ex: "Novo sinal da Legião detectado")
- Indicador de "ultima atualização" em cada módulo
- Feedback auditivo opcional (integrar com Jarbas voice)
- Progress indicators mais granulares em operações longas (backtesting)

---

## 7. Integração com Inteligência (Jarbas/Hermes)

### 7.1 Assistente Jarbas

**Interface Atual** (`/jarbas`):
- Conversação por texto
- Histórico de conversas
- Indicadores de processamento (spinner quando thinking)
- Respostas com evidências básicas

**Pontos Fortes**:
- ✅ Integração com Hermes Central orquestração
- ✅ Acesso sem abandonar página (modal ou sidebar)
- ✅ Histórico preservado durante navegação

**Áreas de Melhoria**:
1. **Respostas contextualizadas** — atualmente respostas genéricas; poderia integrar com contexto do ativo visualizado
2. **Evidências mais ricas** — poderiam incluir links diretos para análises, gráficos, teses
3. **Preparação para voz** — estrutura de voz já prevista, mas não implementada
4. **Acesso rápido** — atalho de teclado para abrir/fechar poderia ser descoberto mais facilmente

### 7.2 Visualização da Legião (Agentes)

**Interface Atual** (`/agentes`):
- Lista de agentes ativos com especialidade
- Status de execução (círculo verde/amber/red)
- Últimas análises geradas

**Pontos Fortes**:
- ✅ Transparência sobre quais agentes estão trabalhando
- ✅ Hierarquia visual (REI → CONDE → Duque → Marqués → Especialista)
- ✅ Memória de agentes via Knowles integrada

**Áreas de Melhoria**:
1. **Overload de informação** — muitos agentes listados podem intimidar
2. **Conectividade clara** — estado `aguardando_backend` poderia ser mais explicativo
3. **Valor agregado** — mostrar *por que* aquele agente é relevante para o usuário atual
4. **Filtro por especialidade** — usuário deveria poder filtrar por agente de risco, de oportunidade, etc.

**Sugestão**:
- Reduzir visibilidade padrão para "agentes em destaque"
- Adicionar opção "Ver todos" para usuários avançados
- Conectar indicadores de agente ao contexto do ativo sendo analisado

---

## 8. Integração com Dados Financeiros

### 8.1 Dados Demonstrativos vs. Reais

**Mecanismo Atual**:
- `isDemonstrative: true` em dados
- `DemoDataBanner` + `SyncStatusBar` exibidos quando dados são demo
- `NetworkOnly` no Service Worker para `/api/*`

**Pontos Fortes**:
- ✅ Transparência total — usuário sabe quando são dados simulados
- ✅ Nunca dados antigos servidos como tempo real
- ✅ Service worker não engana usuário sobre tempo real

**Áreas de Melhoria**:
1. **Transição mais suave** — mudança de demo para real poderia ter animação de "carregando dados reais"
2. **Indicador de frescor** — quanto tempo atrás os dados reais foram atualizados
3. **Modo "apenas demo"** — usuário deveria poder optar por ver apenas dados demonstrativos

### 8.2 Exibição de Dados Financeiros

**Componentes Financeiros**:
- `MetricCard` — formato de métricas (preço, variação, volume)
- `CandlestickChart` — gráficos de velas
- `PayoffChart` — lucro/prejuízo de estratégias
- `DataStateView` — estados de dado

**Avaliação**:
- ✅ Formatação PT-BR consistente (R$, %, etc.)
- ✅ Números tabulares em componentes de valor
- ✅ Cores de estado consistentes (verde positivo, vermelho negativo)
- ⚠️ Algum componentes poderiam usar `numberFormat` mais padronizado
- ⚠️ Símbolos de variação (▲/▼) consistência entre módulos

---

## 9. Desempenho Percebido

### 9.1 Carregamento Inicial

**Mecanismo**:
- `React.lazy` + `Suspense` para todas as rotas
- `manualChunks` separando `charts` (recharts/d3), `icons` (lucide), `react-vendor`
- Service Worker cache de assets estáticos

**Resultados**:
- ✅ Rotas carregam sob demanda — apenas o necessário é buscado
- ✅ PWA enxuta `/lite` carrega rapidamente em mobile
- ⚠️ Primeira carga pode ser lenta se múltiplas rotas forem acessadas rapidamente
- ⚠️ `Suspense` fallback (`RouteLoader`) mostra spinner — poderia ser mais informativo

### 9.2 Atualização de Dados

**Mecanismo**:
- Polling intervalado ou WebSocket para cotações em tempo real
- `SyncStatusBar` indica status de sincronização
- `DemoDataBanner` quando dados estão desatualizados

**Avaliação**:
- ✅ Indicador de status de sincronização presente
- ⚠️ Intervalo de polling poderia ser configurável pelo usuário
- ⚠️ Dados em tempo real poderiam ter indicação de "atualizado há X minutos"

---

## 10. Hallazgos do Diagnóstico UX/UI

### 10.1 Pontos Fortes (✅)

1. **Arquitetura da informação** — fluxo lógico de dashboard → análise → estratégia → relatório
2. **Busca global** — Ctrl+K/Cmd+K é um atalho poderoso e bem descoberto
3. **Estados de interface** — loading, error, empty bem tratados em componentes comuns
4. **Transparência de dados** — dados demo vs. reais claramente marcados
5. **PWA pronto** — instalável em mobile com funcionalidade offline básica
6. **Code splitting** — performance otimizada com chunks manuais
7. **Consistência visual** — Tailwind CSS proporciona aparência coerente
8. **Componentes reutilizáveis** — CandlestickChart, PayoffChart, MetricCard usados em múltiplas páginas

### 10.2 Oportunidades de Melhoria (⚠️)

1. **Design System formal** — palette, tipografia e tokens não documentados oficialmente
2. **Responsividade em tablet** — necessidade de breakpoint específico e layout adaptado
3. **Acessibilidade** — contraste, labels e tab order necessitam auditoria formal
4. **Persistência de preferências** — tema e layout não sobrevivem reinicialização
5. **Microinterações** — algumas áreas poderiam se beneficiar de feedbacks mais ricos
6. **Integração Jarbas** — interface existe, mas conectividade com contexto poderia ser mais profunda
7. **Visualização da Legião** — quantidade de agentes pode ser intimidadora; necessidade de filtros
8. **Tabelas em mobile** — necessitam de versão compacta ou card view alternativo

### 10.3 Riscos (❌)

1. **Dados simulados como reais** — risco mitigado por mecanismo de banner, mas poderia ser mais visível
2. **Overload de informação** — dashboard com muitos indicadores pode sobrecarregar novos usuários
3. **Navegação profunda** — alguns fluxos exigem muitos cliques para alcançar funcionalidades
4. **Performance em conexões lentas** — loading states poderiam ser mais agressivos no fallback demo

---

## 11. Recomendações Imediatas

### 11.1 Prioridade Alta

1. **Definir Design System tokens** — palette formal, tipografia, cores primárias/secundárias
2. **Auditar acessibilidade** — contraste WCAG, labels, tab order nas 3 páginas críticas (Dashboard, AssetAnalysis, Scanner)
3. **Implementar persistência de preferências** — tema e layout salvos no localStorage/sessionStorage
4. **Criar versão compacta de tabelas** — para mobile e tablet (table-view ou cards)

### 11.2 Prioridade Média

5. **Enriquecer respostas do Jarbas** — integrar contexto do ativo visualizado
6. **Adicionar filtros na visualização da Legião** — especialidade, status, destacar agentes em destaque
7. **Melhorar transição demo → real** — animação ou mensagem de "agora dados reais"
8. **Microinterações adicionais** — tooltips, feedbacks de ação, indicadores de progresso

### 11.3 Prioridade Baixa

9. **Animações de estado** — transitions mais suaves entre estados de interface
10. **Feedback auditivo opcional** — integrar com capacidades de voz do Jarbas
11. **Progress indicators** mais granulares em operações longas (backtesting, laboratório)

---

## 12. Próximos Passos da ETAPA ZERO

1. ✅ **Inventário de módulos** — 19 módulos, 50+ componentes, 17 serviços documentados
2. ✅ **Diagnóstico UX/UI** — análise completa de usabilidade, visual e interações
3. ⏳ **Arquitetura de navegação** — proposta de reorganização baseada em usabilidade (próximo documento)
4. ⏳ **Design System** — tokens visuais, tipografia, cores, componentes (próximo documento)
5. ⏳ **Plano de implementação incremental** — fases P3-A a P3-I (próximo documento)

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*