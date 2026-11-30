# B3 Opções Pro — Contratos de Integração Front-end ↔ OpenCode

Este documento descreve os contratos de integração preparados no novo front-end PWA do **B3 Opções Pro** para conexão posterior pelo **OpenCode** ao backend existente, banco Turso, feeds de mercado, orquestrador Hermes, provedores de IA, autenticação, monitoramento e geração de relatórios multimídia.

---

## 1. Arquitetura de Separação de Responsabilidades

- `src/types/domain.ts`: Tipos e interfaces de domínio das 12 telas.
- `src/services/config.ts`: Leitura segura de variáveis `VITE_*` (zero segredos no navegador).
- `src/services/httpClient.ts`: Cliente HTTP com bloqueio automático offline e `credentials: 'include'`.
- `src/services/contracts.ts`: Contratos TypeScript formais (`B3ProApiContracts`).
- `src/services/dataGateway.ts`: Roteador que alterna entre `production` (API real) e `demo` (`src/data/demoFixtures.ts` isolado e identificado como `DEMONSTRAÇÃO`).
- `src/utils/optionsMath.ts`: Cálculo determinístico de payoff para **lote padrão de 100 unidades por perna** (simulação) e multiplicador de lotes (execução real).
- `src/utils/technicalIndicators.ts`: Cálculo local de EMA, SMA, Bandas de Bollinger, RSI(14) e MACD(12,26,9) a partir de candles OHLCV.

---

## 2. Variáveis de Ambiente Esperadas (`VITE_*`)

| Variável | Finalidade | Onde configurar |
| --- | --- | --- |
| `VITE_API_BASE_URL` | URL base do backend B3 Opções Pro (REST) | `.env` / Build |
| `VITE_MARKET_FEED_URL` | Proxy de cotações, candles OHLCV e fundamentalistas | `.env` / Build |
| `VITE_HERMES_WS_URL` | WebSocket do orquestrador Hermes | `.env` / Build |
| `VITE_MEDIA_SERVICE_URL` | Serviço de streaming/geração de áudio e vídeo | `.env` / Build |
| `VITE_VAPID_PUBLIC_KEY` | Chave pública VAPID para Web Push no Service Worker | `.env` / Build |

> **Regra obrigatória de segurança:** Tokens do **Turso**, chaves de provedores de IA (OpenAI, Gemini, Anthropic) e chaves privadas de corretoras/feeds **NUNCA** devem receber prefixo `VITE_`. Todas as chamadas autenticadas devem ser intermediadas pelo backend.

---

## 3. Pontos de Conexão REST & WebSocket

### <a id="core-api"></a>3.1 Backend Core & Scanner B3 (`VITE_API_BASE_URL`)

- `GET /api/market/dashboard-pulse` → `{ quotes: MarketQuote[], movers: MarketMover[], alerts: MarketAlert[], mainCandles: CandleBar[] }`
- `GET /api/options/scanner` → `ScannerOpportunity[]`
  - **Regra de negócios:** Na simulação inicial do scanner, todas as métricas (`maxGainLot100`, `maxLossLot100`, `netPremiumPerUnit`) devem ser calculadas considerando **1 lote = 100 unidades por perna** (respeitando `contractUnit`). Caso algum strike ou prêmio esteja ausente, retornar `validationStatus: 'dados_incompletos'` e `unavailableReason`.
- `GET /api/options/templates` → `StrategyTemplate[]`
- `POST /api/options/orders/real-intent` → Recebe `{ opportunityId, strategyName, asset, lotMultiplier, maxLossLimitBrl }` apenas quando o usuário escolhe explicitamente **Execução Real**.

### <a id="market-feed"></a>3.2 Feed de Mercado & Fundamentalistas (`VITE_MARKET_FEED_URL` ou `VITE_API_BASE_URL`)

- `GET /api/market/candles?symbol=PETR4&timeframe=1D` → `CandleBar[]`
- `GET /api/market/global` → `GlobalMarketAsset[]` (cada item deve incluir obrigatoriamente `source` e `updatedAt`)
- `GET /api/fundamentals/rankings` → `CompanyFundamental[]` (dados CVM/B3 autorizados, sem simulação)

### <a id="hermes"></a>3.3 Hermes, Agentes & Monitoramento (`VITE_API_BASE_URL` / `VITE_HERMES_WS_URL`)

- `GET /api/hermes/workspace` → `{ messages: HermesMessage[], history: HermesAnalysisRecord[] }`
- `POST /api/hermes/chat` → Envia `{ prompt, contextAsset }` e retorna `HermesMessage`
- `GET /api/agents` → `{ agents: AgentProfile[], proposals: AgentProposal[] }`
- `PATCH /api/agents/:id` → Atualiza estado (`ativo` / `pausado`) ou critérios
- `POST /api/agents/proposals/:id/decision` → Envia decisão sobre novo agente proposto pelo Hermes
- `GET /api/monitoring/recommendations` → `RecommendationTracking[]` (inclui `comparisonSeries` para **Previsto × Realizado** e `executionMode`: `'simulacao_100' | 'execucao_real'`)
- `GET /api/agents/criteria-versions` → `AgentCriteriaVersion[]`

### <a id="media"></a>3.4 Relatórios de Áudio e Vídeo (`VITE_MEDIA_SERVICE_URL`)

- `GET /api/media/reports` → `MultimediaReport[]` com `backendAudioUrl` e/ou `backendVideoUrl` prontos para streaming HTML5.

### <a id="push"></a>3.5 PWA & Web Push

- O Service Worker é gerado via `vite-plugin-pwa` com estratégia `NetworkOnly` para qualquer rota `/api/*`, garantindo que cotações antigas nunca sejam servidas como se fossem atuais em modo offline.
- A tela **Configurações & PWA** prepara a permissão `Notification.requestPermission()` e exibe o status para assinatura com `VITE_VAPID_PUBLIC_KEY`.
