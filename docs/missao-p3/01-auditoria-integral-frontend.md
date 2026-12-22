# MISSÃO P3 — ETAPA ZERO: Audição Integral do Frontend

## 1. Visão Geral

Esta é a auditoria completa da interface frontend do **B3 Opções Pro**, realizada antes de qualquer modificação ou redesign. O objetivo é inventariar todas as funcionalidades, rotas, componentes e integrações existentes, preservando o estado atual para referência futura.

**Data da auditoria**: 2026-12-22
**Status**: Documentação apenas — sem alterações de código, commits ou deploys.

---

## 2. Estrutura de Rotas e Páginas

O frontend utiliza **React Router** com **19 rotas principais** (mais a rota PWA enxuta):

| Rota | Componente | Descrição |
|------|-----------|-----------|
| `/` | `DashboardPage` | Página inicial — resumo do mercado e inteligência |
| `/rastreador` | `AssetTrackerPage` | Rastreador de ativos B3 |
| `/universo` | `UniverseB3Page` | Universo de ativos da B3 |
| `/scanner` | `ScannerPage` | Scanner de oportunidades de opções |
| `/ativos` | `AssetAnalysisPage` | Lista de análise de ativos |
| `/ativos/:ticker` | `AssetAnalysisPage` | Análise detalhada por ticker (ex: /ativos/PETR4) |
| `/estrategias` | `StrategiesCatalogPage` | Catálogo de estratégias |
| `/rankings` | `RankingsPage` | Rankings de ativos e estratégias |
| `/dividendos` | `DividendsPage` | Informações sobre dividendos e proventos |
| `/calculadoras` | `CalculatorsPage` | Calculadoras financeiras |
| `/laboratorio` | `StrategyLabPage` | Laboratório de simulação e backtesting |
| `/carteira` | `PortfolioPage` | Gestão de carteira de posições |
| `/risco` | `RiskManagementPage` | Gestão de risco e exposição |
| `/backtesting` | `BacktestingPage` | Backtesting histórico com dados reais |
| `/monitoramento` | `MonitoringPage` | Monitoramento de posições e eventos |
| `/jarbas` | `JarbasPage` | Assistente conversacional Jarbas/Ia |
| `/agentes` | `AgentsPage` | Visão dos agentes da Legião |
| `/relatorios` | `ReportsPage` | Relatórios de análise e performance |
| `/configuracoes` | `SettingsPage` | Configurações do usuário |
| `/lite` | `PwaLitePage` | Versão PWA enxuta (mobile) |

---

## 3. Arquitetura de Componentes

### 3.1 Layout

- **`AppShell`**: Shell principal que envolve todas as páginas, inclui pesquisa global (Ctrl+K/Cmd+K) e sidebar
- **`Sidebar`**: Menu lateral desktop com 14 módulos principais + links complementares
- **`MobileNav`**: Barra de navegação inferior para mobile — acesso rápido a Dashboard, Rastreador, Scanner, Carteira

### 3.2 Páginas (19 componentes principais)

| Componente | Principais funcionalidades |
|------------|--------------------------|
| `DashboardPage` | Visão consolidada do mercado, indicadores, oportunidades |
| `AssetTrackerPage` | Rastreador de cotações em tempo real |
| `UniverseB3Page` | Gestão e visualização do universo B3 |
| `ScannerPage` | Scanner de oportunidades com filtros |
| `AssetAnalysisPage` | Análise detalhada de ativo — gráficos, greks, greks, eventos |
| `StrategiesCatalogPage` | Catálogo organizado de estratégias |
| `RankingsPage` | Rankings de desempenho e potencial |
| `DividendsPage` | Calendário e histórico de dividendos |
| `CalculatorsPage` | Calculadoras de payoff, risco, retornos |
| `StrategyLabPage` | Laboratório de simulação e backtesting |
| `PortfolioPage` | Gestão de carteira e posições |
| `RiskManagementPage` | Análise de risco e exposição |
| `BacktestingPage` | Testes de estratégias contra dados históricos |
| `MonitoringPage` | Monitoramento de posições e alertas |
| `JarbasPage` | Interface do assistente conversacional |
| `AgentsPage` | Visualização da Legião de agentes |
| `ReportsPage` | Geração e visualização de relatórios |
| `SettingsPage` | Preferências e configurações do usuário |

### 3.3 Componentes Comuns (Shared)

- **`CandlestickChart`**: Gráficos de velas para análise técnica
- **`PayoffChart`**: Gráfico de payoff de opções (lucro/prejuízo)
- **`MetricCard`**: Cartão de métricas financeiras (com formatação tabular)
- **`DataStateView`**: Componente para estados de loading, error e empty
- **`GlobalAssetSearch`**: Busca global Ctrl+K/Cmd+K
- **`MarketCenterBackdrop`**: Backdrop de mercado em tempo real
- **`OfflineIndicator`**: Indicador de conectividade
- **`PWAInstallButton`**: Botão de instalação PWA
- **`SyncStatusBar`**: Barra de status de sincronização

### 3.4 Componentes UI (Base)

- **`DataModeBanner`**: Banner indicando dados demonstrativos vs. reais
- **`StateDisplay`**: Display de estado atual

---

## 4. Integrações com Backend e Serviços

Todos os componentes se comunicam com o backend através de uma **camada de serviços desacoplada**:

### 4.1 Services (17 serviços identificados)

| Serviço | Responsabilidade |
|---------|------------------|
| `apiClient` | Cliente HTTP centralizado com interceptors |
| `marketService` | Cotações, mercado, dados de opções |
| `universeService` | Universo de ativos B3 |
| `calculatorService` | Cálculos financeiros (payoff, greks) |
| `portfolioService` | Gestão de carteira e posições |
| `scannerService` | Scanner de oportunidades |
| `strategyService` | Gestão de estratégias |
| `riskService` | Análise de risco e exposição |
| `dividendsService` | Dividendos e proventos |
| `jarbasService` | Assistente conversacional |
| `monitoringService` | Monitoramento de posições |
| `backtestService` | Backtesting de estratégias |
| `contracts.ts` | Contratos TypeScript de domínio |
| `dataGateway` | Gateway de dados (Turso/Backend) |
| `httpClient` | Cliente HTTP genérico |
| `config.ts` | Configuração da aplicação |
| `backendAdapters` | Adaptadores DTO (snake_case -> camelCase) |

### 4.2 Dados Demonstrativos

- `src/data/demoMarketData.ts`: Dados demonstrativos de mercado
- `src/data/demoExtendedData.ts`: Dados estendidos demonstrativos
- `src/data/demoFixtures`: Fixtures de teste

**Princípio**: Dados demonstrativos carregam `isDemonstrative: true` e exibem `DemoDataBanner` + `SyncStatusBar`. Cotações antigas nunca são servidas pelo Service Worker como se fossem tempo real (`NetworkOnly` para `/api/*`).

---

## 5. Gerenciamento de Estado e Contexto

- **`ThemeContext`**: Contexto de tema (Claro/Escuro com glassmorphism)
- **Hooks de PWA**: Status online/offline, preferências visuais, personalização de painéis
- **PWA Service Worker**: Cache de assets estáticos, `NetworkOnly` para chamadas API financeira

---

## 6. Design System Atual

### 6.1 Paleta de Cores (Tailwind CSS)

Auditoria necessária para definir palette oficial, mas identificados:

- Cores Tailwind atuais: `slate`, `gray`, `blue`, `green`, `red`, `amber`
- Tema escuro suportado via ThemeContext
- Cores de estado: verde (positivo), vermelho (risco), âmbar (alertas)

### 6.2 Tipografia

- Fonte default do Tailwind
- Números financeiros: formatação PT-BR em `utils/formatters.ts`

### 6.3 Componentes Reutilizáveis

- Cards, modais, tooltips já implementados nos componentes comuns
- `lucide-react` para ícones (546+ ícones)
- Recharts para visualizações de gráfico

---

## 7. Navegação e Busca

### 7.1 Navegação Principal

- **Desktop**: Sidebar lateral com 14 módulos + links complementares
- **Mobile**: MobileNav com 5 itens principais + pesquisa global
- **Busca Global**: `Ctrl+K` / `Cmd+K` — navegação imediata para `/ativos/:ticker` ou envio para `/rastreador?q=`

### 7.2 Roteamento

- Todas as rotas carregadas sob demanda (`React.lazy`)
- Fallback `*` para `/` (redirecionamento)
- Rota `/ativos/:ticker` reutiliza `AssetAnalysisPage`

---

## 8. Hallazgos Críticos (Auditório)

### 8.1 Fortes

1. **Arquitetura modular bem definida** — separação clara UI / serviços / contratos
2. **Transparência de dados** — dados demonstrativos devidamente marcados
3. **Integração com backend** — 17 serviços desacoplados
4. **PWA pronto** — vite-plugin-pwa configurado com manifest completo
5. **Code splitting** — rotas lazy-loaded + manualChunks para charts, icons, react-vendor
6. **Responsividade** — Sidebar/MobileNav adaptativo para desktop/mobile
7. **Testes embutidos** — vitest + jsdom + Testing Library configurados

### 8.2 Oportunidades de Evolução

1. **Design System formal** — palette, tipografia e componentes documentados oficialmente
2. **Navegação contextual** — busca global funciona, mas navegação entre módulos poderia ser mais intuitiva
3. **Integração Jarbas/Hermes** — interface do assistente existe, mas conectividade com serviços reais precisa ser validada
4. **Experiência mobile** — MobileNav funciona, mas alguns componentes de desktop não são totalmente otimizados para touch
5. **Personalização de painéis** — ThemeContext existe, mas salvamento de preferências do usuário não persiste entre sessões
6. **Componentes duplicados** — auditoria recomendada para identificar componentes que poderiam ser consolidados

### 8.3 Riscos e Limitações

1. **Dados demonstrativos** — cuidadoso para não servir dados simulados como reais
2. **Compatibilidade iOS** — limitações conhecidas de PWA em iOS Safari
3. **Estado de agente** — módulo `Agentes` mostra `aguardando_backend` quando desconectado (intencional)
4. **Sem execução de ordens** — arquitetura impede envio de ordens para corretoras (princípio preservado)

---

## 9. Matriz de Funcionalidade x Rota

| Funcionalidade | Rota Atual | Responsabilidade | Integrações | Destino Proposto |
|----------------|-----------|------------------|-------------|-----------------|
| Dashboard/Resumo | `/` | Apresentação de mercado | marketService | Manter / expandir |
| Rastreador de Ativos | `/rastreador` | Acompanhamento de cotações | marketService, universeService | Manter |
| Universo B3 | `/universo` | Gestão de universo de ativos | universeService | Manter |
| Scanner de Oportunidades | `/scanner` | Triagem e ranking | scannerService, calculatorService | Manter |
| Análise de Ativo | `/ativos`, `/ativos/:ticker` | Ficha detalhada por ativo | marketService, calculatorService, jarbasService | Manter |
| Estratégias | `/estrategias` | Catálogo de estratégias | strategyService | Manter |
| Rankings | `/rankings` | Rankings de desempenho | strategyService, rankings | Manter |
| Dividendos | `/dividendos` | Calendarização e histórico | dividendsService | Manter |
| Calculadora | `/calculadoras` | Cálculos financeiros | calculatorService | Manter |
| Laboratório | `/laboratorio` | Simulação e backtesting | backtestService | Manter |
| Carteira | `/carteira` | Gestão de posições | portfolioService | Reestruturar no contexto patrimonial |
| Risco | `/risco` | Gestão de risco | riskService | Manter |
| Backtesting | `/backtesting` | Testes históricos | backtestService, Turso | Manter |
| Monitoramento | `/monitoramento` | Alertas e posições | monitoringService | Manter |
| Jarbas IA | `/jarbas` | Assistente conversacional | jarbasService, Hermes, Knowles | Expandir integração |
| Agentes | `/agentes` | Visão da Legião | Agentes, governance | Visão técnica discreta |
| Relatórios | `/relatorios` | Relatórios de análise | strategyService, riskService | Manter |
| Configurações | `/configuracoes` | Preferências do usuário | ThemeContext, localStorage | Melhorar persistência |

---

## 10. Próximos Passos da ETAPA ZERO

1. ✅ **Inventário completo** — documentation das 19 rotas, 17 serviços, 50+ componentes
2. ✅ **Diagnóstico de arquitetura** — separação UI/serviços validada
3. ⏳ **Design System specification** — definir palette, tipografia, componentes (próximo documento)
4. ⏳ **Arquitetura de navegação** — propor reorganização baseada em usabilidade (próximo documento)
5. ⏳ **Plano de implementação incremental** — fases P3-A a P3-I (próximo documento)

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*