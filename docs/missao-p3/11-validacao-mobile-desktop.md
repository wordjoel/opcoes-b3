# MISSÃO P3 — ETAPA ZERO: Validação Mobile e Desktop

## 1. Introdução

Validação completa da responsividade e experiência em dispositivos móveis e desktop do frontend do B3 Opções Pro. Este documento define os breakpoints, testes e critérios de aceite para garantir que o redesign funcione excepcionalmente bem em todos os dispositivos alvo.

**Data**: 2026-12-22
**Dispositivos Alvo**: Computadores, Notebooks, Tablets, Smartphones
**Metodologia**: Testes visuais, testes de usabilidade, verificação de breakpoints, testes de performance.

---

## 2. Breakpoints Definidos

Baseado no Design System e na arquitetura do cockpit, definem-se os seguintes breakpoints:

| Token | Largura | Tipo de Dispositivo | Características |
|-------|---------|--------------------|-----------------|
| `-- breakpoint-sm` | 375px | Smartphone (iPhone SE/Standard) | Single column layout, navegação hambúrguer, touch targets ótimos |
| `-- breakpoint-md` | 768px | Tablet (iPad/Mini) | Duas colunas possíveis em alguns componentes, navegação adaptada |
| `-- breakpoint-lg` | 1024px | Notebook/Painel Pequeno | Layout completo de 1 coluna, sidebar funcional |
| `-- breakpoint-xl` | 1440px | Desktop Standard | Layout de 2 colunas possível, área de inteligência lateral |
| `-- breakpoint-xxl` | 1920px+ | Desktop Grande | Layout completo com toda a extensão, múltiplas informações simultâneas |

---

## 3. Critérios de Validação por Dispositivo

### 3.1 Smartphone (375px - 414px)

**Áreas de Testes**:

| Componente | Critério de Aceite | Observações |
|------------|-------------------|-------------|
| **Header/Cockpit** | ✅ Busca global visível, ícone Jarbas, tema toggle | Altura fixa ~64px, elementos touch-friendly (≥44px) |
| **Sidebar** | ✅ Transformado em menu hambúrguer (ícone ☰) | Ao clicar, revela os 5 ambientes principais |
| **MobileNav** | ✅ 5 itens principais visíveis: Central, Mercado, Oportunidades, Patrimônio, Mais | Itens com altura ≥ 44px, espaçamento adequado |
| **Área Principal** | ✅ Cards empilhados verticalmente, full width | Gráficos com zoom touch, legível sem zoom horizontal excessivo |
| **Tabelas** | ⚠️ Ter versão "compacta" ou card view | Se tabela muito larga, exibir em cards ou esconder colunas não essenciais |
| **Gráficos** | ✅ CandlestickChart e PayoffChart responsivos | Zoom por pinça (pinch-to-zoom) funcional, tooltips tapáveis |
| **Área de Inteligência** | ✅ Acima ou abaixo da área principal, full width | Conteúdo legível, botão "Ver mais" funcional |
| **Área de Interação** | ✅ Collapsável no footer ou swipe | Expandir/collapse gestual ou via botão |
| **Rodapé** | ✅ Links acessíveis, scroll para baixo | Texto legível, taps em links funcionam |

**Testes Específicos**:
1. Carregar página em viewport 375px
2. Clicar em ícone hambúrguer → sidebar deve abrir
3. Selecionar ambiente "Mercado" → área principal deve atualizar
4. Testar touch targets: garantir que todos os botões/links têm área ≥ 44×44px
5. Fazer pinça em gráfico → zoom deve acontecer suavemente
6. Testar busca global: Ctrl+K/Cmd+K não se aplica mobile, ícone de lupa no header deve funcionar
7. Verificar que tema claro/escuro salva preferência e persiste ao recarregar

**Critério Global de Aceite para Smartphone**:
- ✅ Layout se adapta sem overflow horizontal em conteúdo essencial
- ✅ Navegação touch funcional (todos os itens clicáveis)
- ✅ Gráficos responsivos com zoom touch
- ✅ Tabelas adaptadas (compactas ou card view)
- ✅ Touch targets ≥ 44px em todos os elementos interativos
- ✅ Tema persistente entre sessões

---

### 3.2 Tablet (768px - 1023px)

**Áreas de Testes**:

| Componente | Critério de Aceite | Observações |
|------------|-------------------|-------------|
| **Header/Cockpit** | ✅ Simplificado: busca + tema + ícone Jarbas (sem contadores detalhados) | Menos informações visíveis que desktop |
| **Sidebar** | ⚠️ Estado "collapsed" ou "expanded" opcional | Pode ser sempre visível ou toggleable |
| **MobileNav** | ✅ Mantido com 5 itens + "Mais" dropdown | Funciona como navegação principal |
| **Área Principal** | ✅ Duas colunas possíveis em alguns componentes | Cards lado a lado quando espaço permitir |
| **Tabelas** | ⚠️ Duas colunas fixas + scroll horizontal restante | Melhor experiência que mobile, ainda assim requer cuidado |
| **Gráficos** | ✅ Dois painéis laterais possível | Ou um gráfico full width com controles |
| **Área de Inteligência** | ✅ Lateral direita ou abaixo, dependendo do layout | Informações adicionais sem poluir área principal |
| **Área de Interação** | ✅ Sidebar direita collapsável | Ou ícone no footer |

**Testes Específicos**:
1. Carregar em viewport 768px
2. Verificar se sidebar permanece visível ou tem toggle
3. Testar layout de 2 colunas em área principal (ex: métricas lado a lado)
4. Testar pinch-to-zoom em gráficos
5. Verificar que tabelas têm melhor comportamentos que em mobile (duas colunas fixas)
6. Testar toggle de tema
7. Verificar persistença de preferências

**Critério Global de Aceite para Tablet**:
- ✅ Layout se adapta com até 2 colunas em áreas não críticas
- ✅ Navegação funcional (mobile + desktop híbrido)
- ✅ Tabelas comportam-se melhor que em mobile
- ✅ Gráficos mantêm legibilidade e funcionalidade
- ✅ Persistência de preferências de tema e layout

---

### 3.3 Notebook (1024px - 1439px)

**Áreas de Testes**:

| Componente | Critério de Aceite | Observações |
|------------|-------------------|-------------|
| **Header/Cockpit** | ✅ Completo: busca, notificações, tema, Jarbas, indicadores de.alertas | Toda a barra de topo utilizável |
| **Sidebar** | ✅ Visível com 5 itens principais + links complementares | Largura adequada para labels de texto |
| **Área Principal** | ✅ Layout de 1 coluna base, mas espaço para expansão | Cards com largura confortável, legível sem zoom |
| **Área de Inteligência** | ✅ Abaixo da área principal, full width, ou lateral fixa | Informações complementares visíveis |
| **Gráficos** | ✅ Full width, controles de toolbar acima | Zoom, seleção de período, tooltips com mouse |
| **Tabelas** | ✅ Tabelas com scroll horizontal quando necessário | Largura de tabela > width da página = scroll |
| **Área de Interação** | ✅ Botões de expand/collapse visíveis | Atalhos de keyboard funcionam (Tab, Enter) |

**Testes Específicos**:
1. Carregar em viewport 1024px e 1440px
2. Verificar sidebar permanece visível em 1024px+
3. Testar layout de 2 colões em componentes não críticos (ex: duas métricas lado a lado)
4. Testar zoom e pan em gráficos usando mouse (wheel, click-drag)
5. Verificar tabelas: scroll horizontal aparece quando tabela > width da página
6. Testar atalhos de keyboard: Tab navega entre áreas interativas
7. Verificar persistença de preferências (tema, layout)

**Critério Global de Aceite para Notebook**:
- ✅ Sidebar visível em 1024px+ (não hambúrguer)
- ✅ Área principal confortável para leitura (linhas de texto ~60-75 caracteres)
- ✅ Gráficos com interação mouse (zoom, seleção)
- ✅ Tabelas comportam-se com scroll horizontal controlado
- ✅ Atalhos de keyboard funcionando

---

### 3.4 Desktop (1440px - 1919px)

**Áreas de Testes**:

| Componente | Critério de Aceite | Observações |
|------------|-------------------|-------------|
| **Header/Cockpit** | ✅ Completo com todas as informações: identidade, busca, notificações/alertas count, tema, Jarbas | Todos os elementos têm espaço adequado |
| **Sidebar** | ✅ Visível com 5 ambientes principais + links complementares | Indicadores de atividade (bolinhas vermelhas/amares) visíveis |
| **Área Principal** | ✅ Layout otimizar: pode ter 2 colunas em módulos não críticos | Espaço generoso para leitura e interação |
| **Área de Inteligência** | ✅ Lateral fixa direita ou abaixo, com altura ajustável | Agentes ativos destacados, eventos do dia |
| **Gráficos** | ✅ Full width, controles de toolbar | Seleção de períodos, comparativos, tooltips detalhados |
| **Tabelas** | ✅ Tabelas fixas ou com scroll horizontal controlado | Dados financeiros alinhados, números tabulares |
| **Área de Interação** | ✅ Painel lateral direito fixo ou collapse no footer | Favoritos, configurações rápidas acessíveis |

**Testes Específicos**:
1. Carregar em viewport 1440px e 1920px
2. Verificar sidebar fixa com 5 ambientes + links complementares
3. Testar layout de 2 colões em: métricas, cards, filtros
4. Testar zoom/pan em gráficos (mouse wheel, click-drag selection)
5. Verificar tabelas: números tabulares alinhados corretamente
6. Testar atalhos de keyboard completos (Tab para navegação, Ctrl+K para busca)
7. Verificar que área de inteligência mostra agentes ativos quando houver
8. Testar persistência de preferências (layout salvo, tema)

**Critério Global de Aceite para Desktop**:
- ✅ Sidebar fixa com 5 ambientes principais visíveis
- ✅ Área principal com layout otimizado para leitura e interação
- ✅ Área de inteligência enriquece a experiência (agentes, eventos)
- ✅ Gráficos com interação completa (zoom, seleção, comparativos)
- ✅ Tabelas com formatação profissional (números tabulares)
- ✅ Atalhos de keyboard completos e descobríveis
- ✅ Persistência de preferências de layout e tema

---

### 3.5 Desktop Extra-Large (1920px+)

**Áreas de Testes**:

| Componente | Critério de Aceite | Observações |
|------------|-------------------|-------------|
| **Header/Cockpit** | ✅ Todos os elementos com espaço generoso | Nenhum elemento apertado ou sobreposto |
| **Sidebar** | ✅ Largura expandida | Pode mostrar todos os 14 módulos originais como opção "power user" |
| **Área Principal** | ✅ Layout de 2+ colunas em múltiplos módulos | Informações densas exibidas simultaneamente |
| **Área de Inteligência** | ✅ Lateral fixa com altura ajustável | Múltiplos agentes destacados, cronologia de eventos |
| **Gráficos** | ✅ Full width com toolbars expansíveis | Múltiplos indicadores, comparativos side-by-side |
| **Tabelas** | ✅ Tabelas largas com cabeçalhos fixos | Ordenação, filtros, dados detalhados visíveis |
| **Área de Interação** | ✅ Painel lateral direito extensivo | Todas as preferências rápidas visíveis sem abrir menus |

**Testes Específicos**:
1. Carregar em viewport 1920px e 2560px
2. Verificar se sidebar pode expandir para mostrar módulos adicionais (opcional)
3. Testar layout de 2+ colunas em múltiplos módulos simultaneamente
4. Testar gráficos com múltiplas overlays/indicadores simultâneos
5. Verificar tabelas com cabeçalhos fixos e scroll horizontal inteligente
6. Testar atalhos avançados (Ctrl+K, numpad, etc.)
7. Verificar persistência avançada de preferências

**Critério Global de Aceite para Desktop Extra-Large**:
- ✅ Layout aproveita espaço sem poluição visual
- ✅ Sidebar pode expandir para modo "power user" (opcional, não obrigatório)
- ✅ Área principal densamente informativa sem overflow
- ✅ Gráficos avançados com múltiplas overlays
- ✅ Tabelas com todos os dados visíveis (cabeçalhos fixos, scroll inteligente)

---

## 4. Ferramentas de Teste

### 4.1 Chrome DevTools

**Passos**:
1. Abrir Chrome DevTools (F12)
2. Clicar no ícone de dispositivos (Toggle device toolbar) ou pressionar `Ctrl+Shift+M` (Windows) / `Cmd+Shift+M` (Mac)
3. Selecionar dispositivo responsivo ou definir largura personalizada
4. Navegar entre os breakpoints: 375px, 768px, 1024px, 1440px, 1920px
5. Testar interações: touches, clicks, rolagem, zoom
6. Verificar console erros em cada breakpoint

### 4.2 Lighthouse

**Passos**:
1. Em Chrome DevTools, aba Lighthouse
2. Selecionar Device: Mobile (Galaxy S5) ou Desktop
3. Clicar em Analyze performance
4. Revisar scores: Performance, Accessibility, Best Practices, SEO
5. Corrigir quaisquer issues críticos apontados

**Critérios Mínimos**:
- Performance: ≥ 80
- Accessibility: ≥ 80 (WCAG AA)
- Best Practices: ≥ 80
- SEO: ≥ 70 (para aplicação interna, menor prioridade)

### 4.3 Testes em Dispositivos Reais

**Recomendado**:
- Testar em pelo menos um dispositivo iOS (iPhone, iPad)
- Testar em pelo menos um dispositivo Android
- Testar em um notebook e um desktop Windows/macOS

**Observações**:
- Verificar se o PWA instala corretamente em dispositivos móveis
- Testar funcionalidades offline em dispositivos reais
- Confirmar que o Service Worker funciona como esperado

---

## 5. Checklist de Validação Mobile/Desktop

### 4.1 Checklist Responsivo (Executar em 5 breakpoints)

- [ ] **Breakpoint 375px (Smartphone)**
  - [ ] Layout sem overflow horizontal essencial
  - [ ] Navegação hambúrguer funcional
  - [ ] Touch targets ≥ 44px
  - [ ] Gráficos responsivos com zoom touch
  - [ ] Tabelas adaptadas (compact/card view)
  - [ ] Tema persistente

- [ ] **Breakpoint 768px (Tablet)**
  - [ ] Layout adapta com até 2 colunas
  - [ ] Navegação funcional (mobile + desktop híbrido)
  - [ ] Tabelas comportam-se melhor que mobile
  - [ ] Gráficos mantêm legibilidade
  - [ ] Persistência de preferências

- [ ] **Breakpoint 1024px (Notebook)**
  - [ ] Sidebar visível (não hambúrguer)
  - [ ] Área principal confortável para leitura
  - [ ] Gráficos com interação mouse
  - [ ] Tabelas com scroll horizontal controlado
  - [ ] Atalhos keyboard funcionando

- [ ] **Breakpoint 1440px (Desktop)**
  - [ ] Sidebar fixa com 5 ambientes
  - [ ] Área principal otimizada
  - [ ] Área de inteligência enriquece experiência
  - [ ] Gráficos com interação completa
  - [ ] Tabelas com formatação profissional
  - [ ] Atalhos keyboard completos

- [ ] **Breakpoint 1920px+ (Desktop Extra-Large)**
  - [ ] Layout aproveita espaço sem poluição
  - [ ] Sidebar pode expandir power user (opcional)
  - [ ] Área principal densamente informativa
  - [ ] Gráficos avançados com múltiplas overlays
  - [ ] Tabelas com todos dados visíveis

### 4.2 Checklist de Desempenho

- [ ] Tempo de carregamento inicial < 2s (broadband) em todos breakpoints
- [ ] Tempo de carregamento inicial < 5s (mobile 3G) em todos breakpoints
- [ ] Memory leaks testados (componentes desmontados liberam recursos)
- [ ] Atualização de dados não bloqueia UI (polling/WebSocket non-blocking)
- [ ] Lighthouse Performance ≥ 80 em todos breakpoints
- [ ] Lighthouse Accessibility ≥ 80 em todos breakpoints

### 4.3 Checklist de Acessibilidade

- [ ] Contraste WCAG AA em todas as páginas em todos breakpoints
- [ ] Keyboard navigation funcional em todos breakpoints (Tab, Shift+Tab, Enter, Esc)
- [ ] Focus order lógico em todos os componentes em todos breakpoints
- [ ] Screen reader compatibility (testado com NVDA/VoiceOver nos breakpoints principais)
- [ ] `prefers-reduced-motion` respeitado em todos breakpoints
- [ ] Labels adequados em todos os inputs em todos breakpoints
- [ ] Textos alternativos em imagens/charts em todos breakpoints

### 4.4 Checklist de Funcionalidades

- [ ] Todas as 19 rotas originais acessíveis em todos breakpoints
- [ ] Busca global funcional (ícone lupa/header) em todos breakpoints
- [ ] Tema claro/escuro funcional em todos breakpoints
- [ ] Persistência de preferências (tema, layout) em todos breakpoints
- [ ] Jarbas assistente acessível em todos breakpoints
- [ ] Eventos Intelligence/Verification exibidos corretamente em todos breakpoints
- [ ] Gráficos (CandlestickChart, PayoffChart) funcionais em todos breakpoints
- [ ] Formulários e filtros funcionais em todos breakpoints

---

## 5. Problemas Comuns e Soluções

### 5.1 Problema: Tabelas ultrapassam tela em mobile

**Solução**:
- Implementar versão "compacta" da tabela
- Converter tabela em série de cards
- Esconder colunas não essenciais em mobile e exibir em tooltip ao hover/focus
- Usar classe `.table-responsive` com `overflow-x: auto` em container

### 5.2 Problema: Gráficos não cabem em resoluções estreitas

**Solução**:
- Graficos responsivos com `max-width: 100%`
- Ferramentas (tooltips) que se ajustam para não ultrapassar tela
- Botão "Ver dados em tabela" como alternativa
- Zoom touch (pinch-to-zoom) como padrão

### 5.3 Problema: Sidebar hambúrguer não abre em mobile

**Solução**:
- Verificar evento `click` no ícone ☰
- Confirmar que `toggleSidebar()` está vinculado corretamente
- Testar em navegadores diferentes (Chrome, Safari, Edge)
- Verificar se `z-index` não está sobrepondo outros elementos

### 5.3 Problema: Toggle de tema não persiste em mobile

**Sotaque**:
- Verificar se `localStorage` está disponível e com quota
- Confirmar que `ThemeContext` salva no `localStorage`/`sessionStorage`
- Testar em modo anônimo/incognito (pode não persistir)
- Verificar política de privacidade do navegador

### 5.4 Problema: Altura fixa do header sobrepõe conteúdo em mobile

**Solução**:
- Header com `position: sticky` e `top: 0`
- Garantir que conteúdo principal tenha `margin-top` igual altura do header
- Testar rolagem para garantir que header não "cubra" conteúdo importante

---

## 6. Cronograma de Validação

| Etapa | Atividade | Responsável | Prazo |
|-------|-----------|-------------|-------|
| 1 | Definir breakpoints e checklist | Equipe de Design/UX | Concluída (ETAPA ZERO) |
| 2 | Testar em Chrome DevTools (5 breakpoints) | Desenvolvedor Frontend | Após P3-D |
| 3 | Testar em Lighthouse (Performance/Accessibility) | QA/Desenvolvedor | Após P3-E |
| 4 | Testar em dispositivos reais (iOS/Android) | QA | Após P3-F |
| 5 | Relatório final de validação | QA/Líder de Projeto | P3-F/P3-H |
| 6 | Ajustes finais baseados em validação | Desenvolvedor | P3-F (Refinamento) |

---

## 6. Critérios de Conclusão da Validação Mobile/Desktop

A validação mobile/desktop será considerada concluída quando:

- [ ] Testes em 5 breakpoints (375px, 768px, 1024px, 1440px, 1920px+) aprovados
- [ ] Lighthouse Performance ≥ 80 em todos breakpoints
- [ ] Lighthouse Accessibility ≥ 80 em todos breakpoints
- [ ] Testes em dispositivos reais (iOS e Android) aprovados
- [ ] Nenhum overflow crítico em nenhum breakpoint
- [ ] Todos os 77 testes unitários passando (ou com plano de correção documentado)
- [ ] Acessibilidade WCAG AA atendida (ou plano de correção ativo)
- [ ] Funcionalidades principais preservadas em todos breakpoints (payoff, risk, scanner, etc.)
- [ ] Persistência de preferências (tema, layout) funcionando em todos breakpoints

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*