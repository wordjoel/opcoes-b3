# Guia de Integração com Backend FastAPI + Turso (Kilo Code)

Este documento orienta a conexão progressiva, módulo por módulo, entre o frontend **B3 Opções Pro** e o backend FastAPI + banco Turso existente, **sem modificar ou recriar o backend**.

## 1. Configuração Base e Autenticação

- Arquivo central: `src/services/apiClient.ts`
- Variável de ambiente suportada: `VITE_API_BASE_URL` (ou configurada dinamicamente em **Configurações**).
- Autenticação preparada: `setAuthSession({ status: 'authenticated', accessToken, userEmail })` injeta automaticamente `Authorization: Bearer <token>` nas requisições de `apiRequest<T>(path, options)`.
- Estados padronizados retornados por todos os serviços: `ApiResponse<T>` contendo `{ data, error, isDemonstrative, sourceLabel, fetchedAt }` e `PaginatedResult<T>` para listas paginadas.

## 2. Plano de Integração dos 14 Módulos Principais + Complementares

| Módulo | Rota UI | Serviço Frontend | Contrato TypeScript | Rota Proposta (Alinhamento FastAPI) | Observações para Kilo Code |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01. Dashboard | `/` | `marketService.ts` (`fetchMarketOverview`) | `MarketOverviewData`, `DashboardWidgetId` | `GET /api/v1/mercado/resumo` | Substituir base demonstrativa usando `adaptBackendAsset` |
| 02. Rastreador de Ativos | `/rastreador` | `universeService.ts` (`fetchB3Universe`) | `PaginatedResult<B3UniverseAsset>` | `GET /api/v1/universo` | Suportar query, setor, liquidez, IV, opções e paginação |
| 03. Universo B3 | `/universo` | `universeService.ts` | `B3UniverseAsset`, `FundamentalSnapshot` | `GET /api/v1/universo/setores` | Consolidar cobertura completa da B3 e múltiplos fundamentalistas |
| 04. Scanner | `/scanner` | `scannerService.ts` (`fetchScannerOpportunities`) | `ScannerOpportunity[]`, `ScannerFilters` | `GET /api/v1/scanner/oportunidades` | Manter `adaptBackendOpportunity` e delegar filtros pesados ao servidor |
| 05. Estratégias | `/estrategias` | `strategyService.ts` | `OptionStrategyCatalogItem[]`, `StrategySimulationMetrics` | `GET /api/v1/estrategias/catalogo` | Sincronizar parâmetros e margens de referência B3 |
| 06. Rankings | `/rankings` | `scannerService.ts` + `universeService.ts` | `RankingCategory`, `RankingEntry` | `GET /api/v1/rankings/{categoria}` | 10 dimensões de ranking (ROI, R/R, Prob., Liq., IV, DY, Fundamental) |
| 07. Dividendos | `/dividendos` | `dividendsService.ts` (`fetchDividendsSnapshot`) | `DividendEvent[]`, `DividendHistoryEntry[]`, `DividendRadarSignal[]` | `GET /api/v1/dividendos/agenda` | Cruzar Data-Com/Data-Ex CVM/B3 com risco de exercício antecipado |
| 08. Calculadoras | `/calculadoras` | `calculatorService.ts` | `BlackScholesResult`, `StrategySimulationMetrics` | `POST /api/v1/calculadoras/precificacao` | **Obrigatório para cálculo definitivo**: regras B3, ajustes ex-provento e IR |
| 09. Laboratório | `/laboratorio` | `strategyService.ts` + `utils/blackScholes.ts` | `StrategyLeg[]`, `PayoffDataPoint[]` | `POST /api/v1/estrategias/simular` | Opcionalmente delegar precificação americana/margem ao backend |
| 10. Carteira | `/carteira` | `portfolioService.ts` (`fetchPortfolioPositions`) | `PortfolioStrategyPosition[]` | `GET /api/v1/carteira/posicoes` | Persistir posições simuladas/monitoradas no banco Turso |
| 11. Backtesting | `/backtesting` | `backtestService.ts` (`executeHistoricalBacktest`) | `BacktestConfig`, `BacktestResult` | `POST /api/v1/backtesting/executar` | **Obrigatório**: histórico real B3 no Turso; sem fabricação local |
| 12. Jarbas IA | `/jarbas` | `jarbasService.ts` (`submitJarbasQuery`, `fetchJarbasAnalysisHistory`) | `JarbasMessage`, `JarbasIntent`, `JarbasAnalysisRecord` | `POST /api/v1/jarbas/consultar` | Orquestrador real de IA com justificativas, confiança e qualidade de dados |
| 13. Agentes | `/agentes` | `jarbasService.ts` (`fetchJarbasAgentsSnapshot`) | `JarbasAgentInfo[]`, `JarbasAgentExecutionState` | `GET /api/v1/agentes/estado` | Nunca simular agentes em execução quando API estiver offline |
| 14. Configurações | `/configuracoes` | `apiClient.ts` + `useLocalPreferences.ts` | `BackendConfig`, `LocalUIPreferences`, `AuthSession` | `GET /api/v1/health` | Gerencia URL base, token Bearer em memória e widgets do Dashboard |
| C1. Análise de Ativos | `/ativos/:ticker` | `marketService.ts` (`fetchAssetDetail`) | `UnderlyingAsset`, `OptionContract[]` | `GET /api/v1/ativos/{ticker}` | Ficha completa, candles OHLC e grade Calls/Puts |
| C2. Gestão de Risco | `/risco` | `riskService.ts` (`fetchRiskSummary`) | `RiskExposureSummary` | `GET /api/v1/risco/matriz` | Matriz Spot x IV e exposição setorial |
| C3. Monitoramento | `/monitoramento` | `monitoringService.ts` | `WatchlistAssetItem[]`, `AlertRule[]` | `GET /api/v1/monitoramento/alertas` | Favoritos, gatilhos de IV/preço e notificações |
| C4. Relatórios | `/relatorios` | `ReportsPage.tsx` + `utils/exporters.ts` | `ReportDefinition` | `GET /api/v1/relatorios/exportar` | Exportação CSV/PDF com integridade demonstrativa |

> **Nota de Alinhamento:** As rotas listadas na coluna *Rota Proposta* são contratos sugeridos para facilitar o mapeamento no Kilo Code. Caso o backend FastAPI já utilize caminhos distintos, basta ajustar apenas os respectivos arquivos em `src/services/*` e `src/adapters/backendAdapters.ts`.

## 3. Lista de Funcionalidades Dependentes do Backend

As funcionalidades abaixo **não são simuladas de forma enganosa no frontend** e dependem da integração com o backend FastAPI + Turso:
1. **Backtesting Histórico Real:** Taxa de acerto, curva de capital, drawdown máximo e operações históricas reais.
2. **Cálculos Definitivos de Precificação e Margem:** Ajuste de strike ex-dividendos/JCP, margem exigida B3 e cálculo tributário oficial nas Calculadoras.
3. **Execução Real dos Agentes Jarbas IA:** Respostas analíticas geradas por LLM/agentes quantitativos, histórico de análises persistido e atualização de estado (`executando`, `concluido`).
4. **Cotações B3 em Tempo Real / Intraday:** Book, liquidez em tempo real, IV intraday e histórico de candles oficial.
5. **Persistência Multi-Dispositivo:** Sincronização de carteira, favoritos, regras de alerta e preferências do usuário no banco Turso.

## 4. Regras de Ouro na Integração

- Ao conectar um módulo via `apiRequest`, defina `isDemonstrative: false` apenas quando os dados vierem efetivamente da resposta do backend.
- Preserve os componentes `DataStateView` e `SyncStatusBar` para manter estados consistentes de carregamento, erro com botão de retry, lista vazia e carimbo de sincronização.
