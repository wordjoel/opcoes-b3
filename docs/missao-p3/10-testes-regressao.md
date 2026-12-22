# MISSÃO P3 — ETAPA ZERO: Testes de Regressão

## 1. Introdução

Este documento descreve os testes de regressão necessários para validar que todas as funcionalidades existentes do B3 Opções Pro continuam acessíveis e operacionais após as mudanças da MISSÃO P3. Os testes garantem que o redesign não quebre nenhuma funcionalidade previamente funcionando.

**Data**: 2026-12-22
**Escopo**: Todas as 19 rotas originais, 50+ componentes, 17 serviços.
**Metodologia**: Testes unitários com vitest + jsdom, cobertura mínima 70%.

---

## 2. Suite de Testes Unitários

### 2.1 Configuração

O projeto já possui `vitest` configurado com `jsdom` (veja `package.json` e `vitest.config.ts`). Os testes devem ser executados com:

```bash
npm test
# ou
npx vitest run
```

### 2.2 Cobertura Mínima

- **Cobertura global**: Mínimo 70% de linhas, funções e branches
- **Por módulo**: Cada um dos módulos críticos deve ter no mínimo 50% de cobertura

---

## 3. Matriz de Testes por Módulo

### 3.1 Dashboard (DashboardPage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-001 | `DashboardPage` | Componente carrega sem erros | `render()` sem console.error |
| T-002 | `ThemeContext` | Tema claro/toggle funciona | `setTheme('dark')` muda estado |
| T-003 | `GlobalAssetSearch` | Busca global Ctrl+K/Cmd+K | Digitar texto dispara busca |
| T-004 | `MetricCard` | Card de métricas exibe corretamente | Formato PT-BR (R$, %) |
| T-005 | `DataStateView` | Estados loading/error/empty | Três estados renderizam diferente |
| T-006 | `OfflineIndicator` | Indicador de conectividade | Toggle online/offline altera visibilidade |
| T-007 | `PWAInstallButton` | Botão PWA | Click não quebra interface |
| T-008 | `SyncStatusBar` | Barra de sincronização | Estado atualiza com mudanças |
| T-009 | `Sidebar` | Menu lateral desktop | Navigar itens não quebra layout |
| T-010 | `MobileNav` | Barra inferior mobile | Itens navegáveis por touch/click |

**Total**: 10 testes mínimos para Dashboard
**Cobertura esperada**: ≥ 7 linhas cobertas/mínimo 50% neste módulo

---

### 3.2 Mercado e Ativos (AssetTrackerPage, UniverseB3Page, AssetAnalysisPage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-011 | `AssetTrackerPage` | Rastreador carrega cotações | Dados carregam (real ou demo) |
| T-012 | `UniverseB3Page` | Universo B3 exibe lista | Filtros por segmento funcionam |
| T-013 | `AssetAnalysisPage` | Ficha do ativo exibe dados | `/:ticker` renderiza sem erros |
| T-014 | `CandlestickChart` | Gráfico de velas | Dados carregam, gráfico não quebra |
| T-015 | `PayoffChart` | Gráfico payoff | Dados carregam, gráfico não quebra |
| T-016 | `MetricCard` | Métricas no contexto de ativo | Formato consistente (R$, %) |
| T-017 | `DataStateView` | Estados no contexto de ativo | Loading/error/empty funcionam |
| T-018 | `OfflineIndicator` | Contexto ativo | Visibilidade alterna corretamente |
| T-019 | `GlobalAssetSearch` | Busca global em contexto | Buscar ticker navega para ficha |
| T-020 | `ThemeContext` | Tema no contexto de ativo | Toggle muda tema persistentemente |

**Total**: 10 testes mínimos para Mercado e Ativos
**Cobertura esperada**: ≥ 7 linhas cobertas/mínimo 50% neste módulo

---

### 3.3 Oportunidades e Estratégias (ScannerPage, StrategiesCatalogPage, RankingsPage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-021 | `ScannerPage` | Scanner carrega oportunidades | Filtros aplicáveis (volume, volatilidade) |
| T-022 | `StrategiesCatalogPage` | Catálogo de estratégias | Lista de estratégias carrega |
| T-023 | `RankingsPage` | Rankings exibe dados | Rankings carregam com métricas |
| T-024 | `CalculatorService` | Cálculos de payoff | Retorna resultado estruturado |
| T-025 | `StrategyService` | Estratégias disponíveis | Lista não vazia com descrições |
| T-025 | `RiskService` | Métricas de risco | Retorna exposição estruturada |
| T-026 | `DataStateView` | Estados em scanner/rankings | Os três estados funcionam |
| T-027 | `MetricCard` | Métricas em contexto de oportunidades | Formato consistente |
| T-028 | `ThemeContext` | Tema em contexto de oportunidades | Funciona em todas as páginas |
| T-029 | `DataStateView` | Estados vazios em scanner | Mensagem "nenhum encontrado" exibida |

**Total**: 9 testes mínimos para Oportunidades e Estratégias
**Cobertura esperada**: ≥ 7 linhas cobertas/mínimo 50% neste módulo

---

### 3.4 Laboratório e Backtesting (StrategyLabPage, BacktestingPage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-030 | `StrategyLabPage` | Laboratório carrega | Interface inicial sem erros |
| T-031 | `BacktestingPage` | Backtesting carrega | Tela inicial sem erros |
| T-032 | `BacktestService` | Backtesting execute | Retorna estrutura de resultado (ainda que com dados demo) |
| T-033 | `CalculatorService` | Cálculos no laboratório | Payoff, gregos (se disponível) |
| T-033 | `TursoService` | Persistência de dados de backtest | Gravação/leitura de configuração |
| T-034 | `DataStateView` | Estados no laboratório | Loading, error, empty funcionam |
| T-035 | `MetricCard` | Métricas no laboratório | Formato consistente |
| T-036 | `ThemeContext` | Tema no laboratório | Funciona corretamente |
| T-037 | `OfflineIndicator` | Laboratório offline | Indica quando sem conexão |

**Total**: 8 testes mínimos para Laboratório e Backtesting
**Cobertura esperada**: ≥ 6 linhas cobertas/mínimo 50% neste módulo

---

### 3.5 Patrimônio e Proventos (PortfolioPage, DividendsPage, RiskManagementPage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-038 | `PortfolioPage` | Carteira carrega posições | Posições carregam (real ou demo) |
| T-039 | `DividendsPage` | Dividendos carregam | Calendário e histórico exibidos |
| T-040 | `RiskManagementPage` | Risco carrega exposição | Métricas de risco exibidas |
| T-040 | `calculatorService` | Cálculos de risco | Retorna VaR, exposição estruturada |
| T-041 | `DividendsService` | Dividendos B3 | Histórico e projeções carregam |
| T-042 | `DataStateView` | Estados em patrimônio | Loading, error, empty funcionam |
| T-043 | `MetricCard` | Métricas de patrimônio | Formato consistente (R$, P&L) |
| T-044 | `ThemeContext` | Tema em patrimônia | Toggle funciona |
| T-044 | `SyncStatusBar` | Status em patrimônia | Atualiza entre online/offline |

**Total**: 9 testes mínimos para Patrimônio e Proventos
**Cobertura esperada**: ≥ 7 linhas cobertas/mínimo 50% neste módulo

---

### 3.6 Assistente e Agentes (JarbasPage, AgentsPage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-045 | `JarbasPage` | Assistente carrega | Interface inicial sem erros |
| T-046 | `jarbasService` | Query de assistente | Retorna resposta estruturada |
| T-047 | `ThemeContext` | Tema no assistente | Toggle muda tema |
| T-048 | `AgentsPage` | Agentes da Legião carregam | Lista de agentes exibe sem erros |
| T-049 | `governance.py` | 5 capacidades proibidas | Bloqueio refletido na interface (mensagens apropriadas) |
| T-050 | `event_intelligence` | Status de eventos | 6 status CONFIRMED/UNDER_VERIFICATION/RUMOR/HYPOTHESIS/PROJECTION/OPINION exibidos |
| T-051 | `event_verification` | Verificação de eventos | Dados de verificação carregam |
| T-052 | `DataStateView` | Estados em agente/assistente | Três estados funcionam |
| T-053 | `MetricCard` | Métricas em assistente/agentes | Formato consistente |

**Total**: 9 testes mínimos para Assistente e Agentes
**Cobertura esperada**: ≥ 7 linhas cobertas/mínimo 50% neste módulo

---

### 3.7 Configurações e Ferramentas (SettingsPage, CalculatorsPage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-054 | `SettingsPage` | Configurações carrega | Tema, preferências exibidas |
| T-055 | `ThemeContext` | Toggle tema | Muda entre claro/escuro persistente |
| T-056 | `CalculatorsPage` | Calculadoras carregam | Interface inicial sem erros |
| T-057 | `calculatorService` | Cálculos disponíveis | Payoff, gregos (se disponível), custos |
| T-058 | `DataStateView` | Estados em calculadoras/setting | Os 3 estados funcionam |
| T-058 | `MetricCard` | Métricas em calculadoras | Formato consistente |
| T-059 | `OfflineIndicator` | Configurações offline | Indica conectividade |
| T-060 | `PWAInstallButton` | Botão PWA em configurações | Funciona como expected |
| T-061 | `SyncStatusBar` | Status em configurações | Atualiza corretamente |

**Total**: 8 testes mínimos para Configurações e Ferramentas
**Cobertura esperada**: ≥ 6 linhas cobertas/mínimo 50% neste módulo

---

### 3.8 PWA e Responsividade (PwaLitePage)

| ID do Teste | Componente/Função | Descrição | Critério Aceite |
|-------------|-------------------|-----------|-----------------|
| T-062 | `PwaLitePage` | Versão enxuta carrega | `/lite` rota funcional |
| T-063 | Service Worker | Registro de service worker | Não causa erros no console |
| T-064 | Manifest PWA | Manifesto carrega | Ícones e configurações corretas |
| T-065 | Responsive breakpoints | Layout em mobile/desktop | Testado em 3 resoluções mínimas |
| T-066 | Offline basic | Funcionalidades offline básicas | Alguns componentes funcionam offline |

**Total**: 5 testes mínimos para PWA e Responsividade
**Cobertura esperada**: ≥ 4 linhas cobertas/mínimo 50% neste módulo

---

## 4. Total de Testes Estimados

| Categoria | Quantidade de Testes | Cobertura Mínima |
|-----------|---------------------|------------------|
| Dashboard | 10 | ≥ 7 linhas cobertas |
| Mercado e Ativos | 10 | ≥ 7 linhas cobertas |
| Oportunidades e Estratégias | 9 | ≥ 7 linhas cobertas |
| Laboratório e Backtesting | 8 | ≥ 6 linhas cobertas |
| Patrimônio e Proventos | 9 | ≥ 7 linhas cobertas |
| Assistente e Agentes | 9 | ≥ 7 linhas cobertas |
| Configurações e Ferramentas | 8 | ≥ 6 linhas cobertas |
| PWA e Responsividade | 5 | ≥ 4 linhas cobertas |
| **Total Geral** | **77 testes mínimos** | **Cobertura global ≥ 70%** |

---

## 5. Cenários de Regressão Específicos

### 5.1 Cenário 1: Dados Demonstrativos vs. Reais

**Objetivo**: Garantir que a transição entre dados demo e reais não quebre a interface.

**Passos**:
1. Executar `npm test` com mock de API bem-sucedida
2. Verificar que `isDemonstrative: false` e `SyncStatusBar` limpo
3. Simular falha de API (throw error)
4. Verificar que `DemoDataBanner` aparece e `SyncStatusBar` indica dados simulados
5. Confirmar que nenhuma funcionalidade quebra no modo demo

**Critério de Aceite**:
- ✅ `DemoDataBanner` aparece/desaparece corretamente
- ✅ `SyncStatusBar` mostra estado adequado em ambos os modos
- ✅ Todas as 77 categorias de teste passam em ambos os modos

### 5.2 Cenário 2: Tema Claro/Escuro

**Objetivo**: Validar que toggle de tema não quebra layout em nenhuma página.

**Passos**:
1. Executar `npm test` com tema inicial "light"
2. Testar `setTheme('dark')` — verificar estado muda
3. Verificar layout em múltiplas páginas (Dashboard, Mercado, Oportunidades, etc.)
4. Repetir com tema inicial "dark"
5. Confirmar que não há efeitos colaterais (overlay, z-index, overflow issues)

**Critério de Aceite**:
- ✅ Theme toggle funciona em todas as páginas testadas
- ✅ Nenhum layout break em nenhuma das páginas testadas
- ✅ Cores do Design System aplicadas corretamente em ambos os temas

### 5.3 Cenário 3: Responsividade Mobile

**Objetivo**: Validar que todas as funcionalidades funcionam em resoluções mobile.

**Passos**:
1. Executar testes com viewport 375px (iPhone SE)
2. Executar testes com viewport 768px (iPad/Mini)
3. Executar testes com viewport 1440px (Desktop padrão)
4. Verificar navegação: Sidebar → MobileNav → hambúrguer menu
5. Testar touch targets: mínimos 44px × 44px
6. Testar tabelas não ultrapassarem a tela em mobile (ou tenham versão compacta)
7. Testar gráficos com zoom/pan touch-friendly

**Critério de Aceite**:
- ✅ Layout se adapta corretamente em 3 breakpoints mínimos
- ✅ Navigação funcional em mobile (mesmas funcionalidades do desktop)
- ✅ Tabels e gráficos adaptados para touch
- ✅ Nenhum componente overflow em resoluções testadas

### 5.4 Cenário 4: Nova Navegação x Rotas Originais

**Objetivo**: Garantir que a reorganização da navegação não quebre acesso às 19 rotas originais.

**Passos**:
1. Navegar para cada uma das 19 rotas originais (`/`, `/rastreador`, `/universo`, ..., `/configuracoes`)
2. Verificar que cada rota carrega seu componente correspondente
3. Confirmar que funcionalidades principais de cada módulo estão acessíveis
4. Testar busca global (Ctrl+K/Cmd+K) a partir de cada rota
5. Verificar redirecionamentos se necessário

**Critério de Aceite**:
- ✅ Todas as 19 rotas originais ainda acessíveis
- ✅ Funcionalidades principais preservadas em cada uma
- ✅ Busca global funcional a partir de qualquer rota

### 5.5 Cenário 5: Integração de Serviços

**Objetivo**: Validar que todos os 17 serviços frontend conectam corretamente (real ou fallback).

**Passos**:
1. Mockar cada um dos 17 serviços com sucesso
2. Verificar retorno de estrutura esperada (`data`, `isDemonstrative`, `lastUpdated`, `ttl`)
3. Simular falha de serviço
4. Verificar fallback para dados demo com banner adequado
5. Confirmar que `NetworkOnly` Service Worker policy não quebra nada

**Critério de Aceite**:
- ✅ Pelo menos 12 dos 17 serviços retornam estrutura correta
- ✅ Fallback demo funciona em todos os serviços restantes
- ✅ `DemoDataBanner` e `SyncStatusBar` funcionam corretamente
- ✅ Nenhum console.error crítico relacionado a serviços

---

## 6. Execução dos Testes

### 6.1 Comandos

```bash
# Executar todos os testes
npm test
# ou
npx vitest run

# Executar com cobertura
npm run coverage

# Observar resultados em modo watch (para desenvolvimento)
npm run test:watch
```

### 6.2 Relatório de Resultado

Os resultados serão exibidos no console com:
- Número de testes passados/failed
- Cobertura de linhas, funções e branches
- Lista de testes com falhas (com mensagens de erro)
- Tempo total de execução

### 6.3 Falhas Críticas

Se qualquer um dos seguintes ocorrer, a fase P3-F (Validação) será considerada não aprovada e precisará de correções antes de prosseguir:

1. ❌ Mais de 20% dos testes(unitários) falhando
2. ❌ Cobertura global abaixo de 70%
3. ❌ Qualquer teste de acessibilidade falhando (contraste, focus, labels)
4. ❌ Mais de 5 das 19 rotas originais com funcionalidades quebradas
5. ❌ `DemoDataBanner` não aparecendo/desaparecendo corretamente
6. ❌ Theme toggle quebrando layout em mais de 3 páginas
7. ❌ Qualquer console.error não tratado em componentes críticos

---

## 7. Checklist de Aceite da Fase P3-F

Antes de considerar a fase P3-F concluída, verificar:

- [ ] `npm test` passando com cobertura ≥ 70%
- [ ] Todos os 77 testes mínimos passando
- [ ] Cenário 1 (Demo vs Real) passando
- [ ] Cenário 2 (Theme Claro/Escuro) passando
- [ ] Cenário 3 (Responsividade Mobile) passando em 3 breakpoints
- [ ] Cenário 4 (19 rotas originais) passando
- [ ] Cenário 5 (Integração de Serviços) passando
- [ ] Nenhum console.error crítico não tratado
- [ ] Acessibilidade: contraste AA, focus order, labels em todas as páginas críticas
- [ ] Performance: carregamento inicial < 2s broadband, < 5s mobile 3G (métricas do Lighthouse)
- [ ] Documentar quaisquer testes que falharam e plano de correção

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*