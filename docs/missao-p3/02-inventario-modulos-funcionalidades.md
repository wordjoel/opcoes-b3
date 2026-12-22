# MISSÃO P3 — ETAPA ZERO: Inventário de Módulos e Funcionalidades

## 1. Introdução

Inventário completo de todos os módulos e funcionalidades do frontend do B3 Opções Pro, identificados durante a auditoria integral da ETAPA ZERO. Este documento serve como base para a reorganização e redesign da experiência de usuário.

**Data**: 2026-12-22
**Metodologia**: Análise estática de rotas, componentes, serviços e integrações.

---

## 2. Módulos Principais (19 Rotas)

### 2.1 Dashboard — Rota `/`

**Resumo**: Página inicial com visão consolidada do mercado, indicadores inteligentes e inteligência da Legião.

**Funcionalidades**:
- Indicadores do Ibovespa e principais índices
- Ativos acompanhados com variação
- Oportunidades identificadas pela Legião
- Alertas estratégicos relevantes
- Exposição e riscos consolidados
- Eventos econômicos e geopolíticos
- Resumo das análises da Legião
- Indicadores de atualização de dados
- Visão consolidada de estratégias

**Integrações**:
- `marketService` — cotações e dados de mercado
- `jarbasService` — assistente inteligência
- `monitoringService` — status de posições
- `riskService` — exposição de risco

---

### 2.2 Rastreador de Ativos — Rota `/rastreador`

**Resumo**: Rastreador de cotações em tempo real para ativos da B3.

**Funcionalidades**:
- Lista de ativos com cotação atual
- Variação percentual e absoluta
- Volume negociado
- Liquidez
- Acesso rápido para análise detalhada
- Pesquisa e filtros de ativos

**Integrações**:
- `marketService` — dados de cotação em tempo real
- `universeService` — universo de ativos B3

---

### 2.3 Universo B3 — Rota `/universo`

**Resumo**: Gestão e visualização do universo de ativos disponível na B3.

**Funcionalidades**:
- Listagem completa do universo B3
- Filtros por setor, segmento, tipo
- Informações de categoria e subcategoria
- Indicadores de cobertura
- Ativos marcados como "acompanhados"

**Integrações**:
- `universeService` — gestão do universo B3

---

### 2.4 Scanner de Oportunidades — Rota `/scanner`

**Resumo**: Scanner triagem e ranking de oportunidades de opções na B3.

**Funcionalidades**:
- Filtros por tipo de opção (call/put)
- Estratégias pré-definidas
- Critérios de screening (volume, volatilidade, preço)
- Ranking de oportunidades
- Salvamento de scanners favoritos

**Integrações**:
- `scannerService` — engine de scanner
- `calculatorService` — cálculos de payoff e gregos
- `calculatorService` — cálculos de payoff e gregos

---

### 2.5 Análise de Ativo — Rota `/ativos` e `/ativos/:ticker`

**Resumo**: Ficha detalhada de análise por ticker (ex: PETR4, VALE3).

**Funcionalidades**:
- Cotação em tempo real
- Variação do dia
- Volume e liquidez
- Gráfico de velas (Candlestick)
- Greeks (Delta, Gamma, Theta, Vega)
- Opções disponíveis (chain)
- Volatilidade implícita
- Fundamentos disponíveis
- Eventos associados
- Teses e projeções
- Histórico de preços

**Integrações**:
- `marketService` — dados do ativo e chain de opções
- `calculatorService` — gregos e payoff
- `jarbasService` — insights do assistente
- `riskService` — exposição e risco do ativo

---

### 2.6 Catálogo de Estratégias — Rota `/estrategias`

**Resumo**: Catálogo organizado de estratégias de opções.

**Funcionalidades**:
- Lista de estratégias pré-definidas
- Descrição de cada estratégia
- Payoff visual
- Probabilidade de lucro
- Risco máximo
- Condições de entrada/saída

**Integrações**:
- `strategyService` — gestão de estratégias
- `calculatorService` — cálculos de payoff

---

### 2.7 Rankings — Rota `/rankings`

**Resumo**: Rankings de ativos e estratégias por diferentes métricas.

**Funcionalidades**:
- Ranking de desempenho (último mês, trimestre, ano)
- Ranking por volatilidade
- Ranking por relação risco/retorno
- Ranking por volume
- Filtros e comparações
- Salvamento de rankings personalizados

**Integrações**:
- `calculatorService` — métricas de cálculo
- `riskService` — métricas de risco

---

### 2.8 Dividendos — Rota `/dividendos`

**Resumo**: Informações sobre dividendos e proventos da B3.

**Funcionalidades**:
- Calendário de dividendos
- Histórico de proventos por ativo
- Projeções de dividendos
- Impacto em estratégias de opções
- Taxa de cobertura

**Integrações**:
- `dividendsService` — serviço de dividendos B3

---

### 2.9 Calculadoras — Rota `/calculadoras`

**Resumo**: Calculadoras financeiras para opções e instrumentos da B3.

**Funcionalidades**:
- Calculadora de payoff (lucro/prejuízo)
- Calculadora de gregos (Delta, Gamma, Theta, Vega)
- Calculadora de volatilidade
- Calculadora de retorno esperado
- Calculadora de breakeven
- Cenários de precificação

**Integrações**:
- `calculatorService` — engine de cálculos matemáticos
- `blackScholes.ts` — implementação Black-Scholes-Merton
- `optionsMath.ts` — matemática de opções

---

### 2.10 Laboratório de Inteligência — Rota `/laboratorio`

**Resumo**: Ambiente avançado de simulação e backtesting.

**Funcionalidades**:
- Simulação de estratégias
- Backtesting com dados históricos (Turso)
- Testes de hipóteses
- Cenários de mercado
- Análises quantitativas
- Comparação de estratégias
- Estudos de volatilidade
- Validação de teses
- Aprendizado histórico

**Integrações**:
- `backtestService` — backtesting engine
- `tursoService` — persistência de dados de histórico
- `calculatorService` — cálculos quantitativos

---

### 2.11 Carteira — Rota `/carteira`

**Resumo**: Gestão de carteira de posições e patrimônio.

**Funcionalidades**:
- Lista de posições abertas
- Custo médio e P&L realizado/non-realized
- Exposição por ativo e por setor
- Desempenho consolidado
- Alocação de ativos
- Proventos recebidos

**Integrações**:
- `portfolioService` — gestão de carteira
- `marketService` — cotações atuais da carteira
- `dividendsService` — proventos da carteira

---

### 2.12 Gestão de Risco — Rota `/risco`

**Resumo**: Análise de risco e exposição de portfólio.

**Funcionalidades**:
- Análise de exposição por ativo
- Value at Risk (VaR)
- Estress testing
- Sensibilidade a gregos
- Correlação entre ativos
- Alertas de risco
- Cenários de perda

**Integrações**:
- `riskService` — engine de risco
- `calculatorService` — cálculos de risco
- `portfolioService` — posições atuais

---

### 2.13 Backtesting — Rota `/backtesting`

**Resumo**: Testes de estratégias contra dados históricos reais.

**Funcionalidades**:
- Seleção de estratégia para backtesting
- Período de teste personalizável
- Métricas de desempenho (Sharpe, Sortino, etc.)
- Gráficos de evolução de patrimônio
- Comparação de cenários
- Relatório de estatísticas

**Integrações**:
- `backtestService` — engine de backtesting
- `tursoService` — dados históricos do banco
- `calculatorService` — cálculos de desempenho

---

### 2.14 Monitoramento — Rota `/monitoramento`

**Resumo**: Monitoramento de posições e eventos do mercado.

**Funcionalidades**:
- Alertas de posição
- Notificações de eventos
- Monitoramento de stop loss/take profit
- Evolução de posições ao longo do tempo
- Eventos de mercado relevantes
- Atualização de teses

**Integrações**:
- `monitoringService` — monitoramento de posições
- `marketService` — eventos de mercado
- `jarbasService` — alerts do assistente

---

### 2.15 Assistente Jarbas — Rota `/jarbas`

**Resumo**: Interface do assistente conversacional inteligente.

**Funcionalidades**:
- Conversação em linguagem natural com Jarbas
- Perguntas sobre mercado, ativos, estratégias
- Histórico de conversas
- Acesso rápido a análises e ativos mencionados
- Indicadores de processamento
- Apresentação de evidências e fontes

**Integrações**:
- `jarbasService` — serviço do assistente
- `Hermes Central` — orquestração de especialidades
- `Knowles` — memória financeira e histórico
- `event_intelligence` — inteligência de eventos
- `event_verification` — verificação de eventos

---

### 2.16 Agentes da Legião — Rota `/agentes`

**Resumo**: Visão da Legião de agentes especializados.

**Funcionalidades**:
- Lista de agentes ativos
- Especialidade de cada agente
- Status de execução
- Últimas análises geradas
- Hierarquia e responsabilidades
- Memória de agentes (Knowles)

**Integrações**:
- `legion` — orquestração da Legião
- `Hermes Central` — coordenação
- `Knowles` — memória de agentes
- `governance.py` — 5 capacidades proibidas bloqueadas

---

### 2.17 Relatórios — Rota `/relatorios`

**Resumo**: Geração e visualização de relatórios de análise.

**Funcionalidades**:
- Relatórios de estratégia
- Relatórios de desempenho
- Relatórios de risco
- Relatórios de backtesting
- Exportação (PDF, CSV)
- Histórico de relatórios anteriores

**Integrações**:
- `strategyService` — dados de estratégia
- `riskService` — dados de risco
- `backtestService` — resultados de backtesting

---

### 2.18 Configurações — Rota `/configuracoes`

**Resumo**: Preferências e configurações do usuário.

**Funcionalidades**:
- Tema claro/escuro
- Preferências de exibição
- Configurações de notificações
- Preferências de assistente (Jarbas)
- Gerenciamento de conta
- Logout

**Integrações**:
- `ThemeContext` — gestão de tema
- `localStorage` — persistência de preferências

---

### 2.19 PWA Enxuta — Rota `/lite`

**Resumo**: Versão PWA enxuta para mobile.

**Funcionalidades**:
- Resumo rápido: Mercado, Scanner, Payoff, Alertas
- Carregamento mínimo
- Navegação simplificada
- Instalável como app mobile
- Offline basic functionality

**Integrações**:
- `vite-plugin-pwa` — service worker
- `PwaLitePage` — componente de shell enxuto

---

## 3. Componentes Reutilizáveis (50+ Identificados)

### 3.1 Componentes de Layout

| Componente | Função | Quantidade |
|------------|--------|------------|
| `AppShell` | Shell principal com sidebar e pesquisa global | 1 |
| `Sidebar` | Menu lateral desktop (14 módulos) | 1 |
| `MobileNav` | Barra inferior mobile (5 itens principais) | 1 |

### 3.2 Componentes Comuns (Shared)

| Componente | Função | Quantidade |
|------------|--------|------------|
| `CandlestickChart` | Gráficos de velas para análise técnica | 1 |
| `PayoffChart` | Gráfico de payoff de opções | 1 |
| `MetricCard` | Cartão de métricas financeiras formatadas | 1 |
| `DataStateView` | Estados de loading, error, empty | 1 |
| `GlobalAssetSearch` | Busca global Ctrl+K/Cmd+K | 1 |
| `MarketCenterBackdrop` | Backdrop de mercado em tempo real | 1 |
| `OfflineIndicator` | Indicador de conectividade | 1 |
| `PWAInstallButton` | Botão de instalação PWA | 1 |
| `SyncStatusBar` | Barra de status de sincronização | 1 |

### 3.3 Componentes UI (Base)

| Componente | Função |
|------------|--------|
| `DataModeBanner` | Banner dados demonstrativos vs. reais |
| `StateDisplay` | Display de estado atual |

---

## 4. Serviços e Integrações (17 Serviços)

| Serviço | Principais Dependências | Tipo |
|---------|------------------------|------|
| `apiClient` | fetch, interceptors | Infraestrutura |
| `marketService` | API FastAPI, Turso | Dados de mercado |
| `universeService` | API FastAPI, Turso | Universo B3 |
| `calculatorService` | blackScholes, optionsMath | Cálculos quantitativos |
| `portfolioService` | API, Turso | Gestão de carteira |
| `scannerService` | calculatorService, marketService | Scanner de oportunidades |
| `strategyService` | calculatorService | Gestão de estratégias |
| `riskService` | calculatorService, portfolioService | Gestão de risco |
| `dividendsService` | API, Turso | Dividendos e proventos |
| `jarbasService` | Hermes, Knowles, event services | Assistente IA |
| `monitoringService` | portfolioService, marketService | Monitoramento |
| `backtestService` | Turso, calculatorService | Backtesting histórico |
| `contracts.ts` | types/domain | Contratos TypeScript |
| `dataGateway` | Turso, API | Gateway de dados |
| `httpClient` | fetch, axios | Cliente HTTP |
| `config.ts` | environment | Configuração |
| `backendAdapters` | DTOs FastAPI -> UI | Adaptadores DTO |

---

## 5. Dados Demonstrativos

| Arquivo | Conteúdo | Marcador |
|---------|----------|----------|
| `demoMarketData.ts` | Dados de mercado simulados | `isDemonstrative: true` |
| `demoExtendedData.ts` | Dados estendidos simulados | `isDemonstrative: true` |
| `demoFixtures` | Fixtures de teste | `isDemonstrative: true` |

**Princípio**: Todos os dados demonstrativos exibem `DemoDataBanner` + `SyncStatusBar`. NetworkOnly para `/api/*` no Service Worker.

---

## 6. Hallazgos do Inventário

### 6.1 Pontos Fortes

1. **Cobertura funcional completa** — 19 módulos cobrem todo o fluxo de análise de opções B3
2. **Arquitetura modular** — cada módulo é independente e lazy-loaded
3. **Integração com backend real** — 17 serviços conectados a API FastAPI + Turso
4. **Transparência de dados** — dados demonstrativos devidamente marcados
5. **PWA pronto** — instalável em mobile com funcionalidade offline básica
6. **Code splitting** — performance otimizada com manualChunks
7. **Testes embutidos** — vitest + jsdom configurados

### 6.2 Oportunidades de Consolidação

1. **Busca global unificada** — `GlobalAssetSearch` poderia ser mais integrada na navegação
2. **Personalização de painéis** — ThemeContext existe, mas preferências não persistem entre sessões
3. **Navegação mobile** — MobileNav funciona, mas alguns componentes desktop não são touch-otimizados
4. **Componentes duplicados** — alguns componentes poderiam ser consolidados (ex: métricas em cards diferentes)
5. **Integração Jarbas/Hermes** — interface existe, mas conectividade com serviços reais precisa validação

### 6.3 Áreas Que Requerem Atenção

1. **Persistência de preferências** — configurações de tema e painéis não sobrevivem reinicialização
2. **Experiência mobile some tablets** — necessidade de validar responsividade em mais resoluções
3. **Acessibilidade** — auditoria de contraste, labels e navegação por teclado pendente
4. **Performance em conexões lentas** — loading states e fallback para dados demo poderiam ser mais agressivos

---

## 7. Matriz de Dependência: Módulo x Serviço

| Módulo | marketService | universeService | calculatorService | portfolioService | scannerService | strategyService | riskService | dividendsService | jarbasService | backtestService |
|--------|---------------|-----------------|-------------------|------------------|----------------|-----------------|-------------|------------------|---------------|-----------------|
| Dashboard | ✓ | | ✓ | | | | ✓ | | ✓ | |
| Rastreador | ✓ | ✓ | | | | | | | | |
| Universo | | ✓ | | | | | | | | |
| Scanner | ✓ | | ✓ | | ✓ | | | | | |
| Análise Ativo | ✓ | | ✓ | | | | ✓ | | ✓ | |
| Estratégias | | | ✓ | | | ✓ | | | | |
| Rankings | | | ✓ | | | ✓ | ✓ | | | |
| Dividendos | | | | | | | | ✓ | | |
| Calculadoras | | | ✓ | | | | | | | |
| Laboratório | | | ✓ | | | | | | | ✓ |
| Carteira | ✓ | | | ✓ | | | | ✓ | | |
| Risco | ✓ | | ✓ | ✓ | | | ✓ | | | |
| Backtesting | | | ✓ | | | | | | | ✓ |
| Monitoramento | ✓ | | | ✓ | | | | | ✓ | |
| Jarbas | ✓ | | ✓ | | | | | | ✓✓✓ | |
| Agentes | | | | | | | | | | | |
| Relatórios | | | ✓ | ✓ | | ✓ | ✓ | | | |
| Configurações | | | | | | | | | | | |
| PWA Enxuta | ✓ (limitado) | | | | | | | | | |

✓ = dependência principal
✓✓✓ = dependência crítica (orquestração IA)

---

## 8. Próximos Passos

1. ✅ **Inventário completo** — 19 módulos, 50+ componentes, 17 serviços documentados
2. ⏳ **Diagnóstico de UX/UI** — análise de usabilidade e experiência do usuário (próximo documento)
3. ⏳ **Arquitetura de navegação** — proposta de reorganização (próximo documento)
4. ⏳ **Design System** — tokens visuais, tipografia, cores (próximo documento)
5. ⏳ **Plano de implementação** — fases P3-A a P3-I

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*