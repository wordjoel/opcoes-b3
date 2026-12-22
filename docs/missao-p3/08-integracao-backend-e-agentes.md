# MISSÃO P3 — ETAPA ZERO: Integração Backend e Agentes

## 1. Introdução

Integração do frontend do B3 Opções Pro com o backend real (FastAPI + Turso) e com os agentes da Legião, Hermes e serviços quantitativos. Este documento descreve os contratos existentes, adaptações necessárias e a forma como o frontend consome os serviços autorizados sem replicar lógica ou fórmulas financeiras.

**Data**: 2026-12-22
**Princípio**: Frontend consome resultados de serviços autorizados — não replica fórmulas ou lógica de backend.

---

## 2. Contratos TypeScript Atuais

### 2.1 Estrutura de Tipos (`src/types/`)

Os contratos TypeScript definem a comunicação entre frontend e backend. Todos os tipos estão em `src/types/` e são usados pelos 17 serviços da aplicação.

| Arquivo | Principais Tipos | Finalidade |
|---------|------------------|------------|
| `market.ts` | `MarketData`, `OptionChain`, `TickerInfo` | Cotações, chain de opções |
| `universe.ts` | `Asset`, `UniverseItem`, `Sector` | Universo de ativos B3 |
| `portfolio.ts` | `Position`, `Portfolio`, `PnL` | Posições e desempenho da carteira |
| `dividends.ts` | `Dividend`, `ExDate`, `Yield` | Dividendos e proventos |
| `risk.ts` | `RiskExposure`, `VaR`, `Greeks` | Risco e gregos |
| `strategy.ts` | `Strategy`, `PayoffResult`, `Scenario` | Estratégias e payoff |
| `scanner.ts` | `ScannerFilter`, `ScannerResult`, `Opportunity` | Scanner de oportunidades |
| `calculator.ts` | `PayoffInput`, `GreeksInput`, `CalcResult` | Cálculos financeiros |
| `reports.ts` | `Report`, `PerformanceMetrics`, `BacktestResult` | Relatórios e backtesting |
| `agents.ts` | `Agent`, `Specialty`, `Status` | Agentes da Legião |
| `jarbas.ts` | `JarbasQuery`, `JarbasResponse`, `Context` | Assistente Jarbas |
| `api.ts` | `ApiResponse`, `ErrorResponse` | Contrato genérico da API |
| `domain.ts` | `DomainEntity`, `Identifier` | Entidades de domínio geral |
| `editorial.ts` | `Editorial`, `Analysis`, `Insight` | Análises e insights |
| `monitoring.ts` | `MonitoringData`, `Alert` | Monitoramento de posições |
| `backtest.ts` | `BacktestConfig`, `BacktestResult` | Backtesting de estratégias |

### 2.2 Adaptadores DTO (`src/adapters/`)

**Função**: Adaptadores convertem o formato `snake_case` do backend FastAPI para o `camelCase` esperado pelo frontend React.

**Adaptadores Identificados**:

| Adaptador | Backend → Frontend | Descrição |
|-----------|--------------------|-----------|
| `backendAdapters.ts` | Conversão geral | Adaptador mestre que chama adaptadores específicos |
| `marketAdapter` | `MarketData` ↔ `OptionChain` | Converte dados de mercado FastAPI para types do frontend |
| `portfolioAdapter` | `Position` ↔ `Portfolio` | Converte posições e P&L |
| `dividendsAdapter` | `Dividend` list | Converte histórico de dividendos |
| `riskAdapter` | `Greeks`, `VaR` | Converte métricas de risco |
| `strategyAdapter` | `Strategy`, `PayoffResult` | Converte estratégias e resultados |
| `scannerAdapter` | `Opportunity` list | Converte resultados do scanner |
| `calculatorAdapter` | `PayoffResult`, `Greeks` | Converte resultados de cálculo |
| `jarbasAdapter` | `JarbasResponse` | Converte resposta do assistente |
| `eventAdapter` | `Event`, `VerificationStatus` | Converte eventos intelligence |

**Princípio**: Nenhum componente de página executa `fetch` diretamente; toda comunicação passa por `src/services/*` e `src/services/apiClient.ts`.

---

## 3. Serviços Frontend e suas Integrações

### 3.1 Visão Geral dos 17 Serviços

| Serviço | Integração Backend | Integração Agentes | Observações |
|---------|-------------------|-------------------|-------------|
| `apiClient` | Cliente HTTP centralizado | — | Interceptors, base URL, auth headers |
| `marketService` | ✅ FastAPI `/market` | ⚠️ Agentes de mercado | 20+ endpoints: cotações, chain, vencimentos |
| `universeService` | ✅ FastAPI `/universe` | — | Ativos B3, filtros por setor/segmento |
| `calculatorService` | ✅ FastAPI `/calculator` | ⚠️ Agentes quantitativos | Payoff, gregos, volatilidade, breakeven |
| `portfolioService` | ✅ FastAPI `/portfolio` | — | Positions, P&L, alocação, proventos |
| `scannerService` | ✅ FastAPI `/scanner` | — | Filtros, ranking, oportunidades |
| `strategyService` | ✅ FastAPI `/strategy` | — | Estratégias, payoff visual, cenários |
| `riskService` | ✅ FastAPI `/risk` | — | Exposição, VaR, sensibilidade, correlação |
| `dividendsService` | ✅ FastAPI `/dividends` | — | Calendário, histórico, projeções |
| `jarbasService` | ✅ FastAPI `/jarbas` | — | Assistente, contexto, histórico |
| `monitoringService` | ✅ FastAPI `/monitoring` | — | Alertas, status de posição, eventos |
| `backtestService` | ✅ Turso/DB histórico | — | Configuração, execução, resultados |
| `contracts.ts` | — | — | Tipos puros, sem execução |
| `dataGateway` | ✅ Turso | — | Gateway direto ao banco de dados |
| `httpClient` | ✅ Fetch wrapper | — | Interceptors, error handling |
| `config.ts` | ✅ Environment vars | — | API keys, URLs, feature flags |
| `backendAdapters` | ✅ FastAPI DTOs | — | snake_case ↔ camelCase |

### 3.2 Integração com Backend Real (FastAPI + Turso)

#### 3.2.1 Atualização de Endpoints

O frontend atualmente usa dados demonstrativos (`demoMarketData.ts`, `demoExtendedData.ts`). A integração com backend real requer:

1. **Atualização de serviços** — apontar `marketService`, `portfolioService`, etc. para endpoints reais
2. **Remoção de modo demonstra** — desativar `isDemonstrative` ou garantir que banner apareça quando dado for demo
3. **Tratamento de erros** — backend pode retornar erros diferentes (401, 422, 500) vs. dados demo sempre disponíveis

#### 3.2.2 Exemplos de Endpoints Integração

| Módulo | Endpoint FastAPI | DTOs Envolvidos | Observações |
|--------|------------------|-----------------|-------------|
| **Cotações** | `GET /market/quotes?tickers=PETR4,VALE3` | `MarketData`, `TickerInfo` | Dados em tempo real, cache curto (seconds) |
| **Chain de Opções** | `GET /market/chain?ticker=PETR4&date=2024-12-20` | `OptionChain`, `Greek` | Grecs calculados pelo backend ou pelo calculatorService |
| **Universo B3** | `GET /universe/list?segmento= ações` | `Asset[]`, `Sector[]` | Filtro por segmento, setor, liquidez |
| **Carteira** | `GET /portfolio?usuario=id` | `Position[]`, `PnL`, `Exposure` | Dados do usuário logado, persiste em Turso |
| **Dividendos** | `GET /dividends/calendar?ano=2024` | `Dividend[]`, `ExDate[]` | Calendário completo, projeções |
| **Scanner** | `POST /scanner/filter` | `ScannerFilter`, `ScannerResult` | Filtros: volume, volatilidade, preço, estratégia |
| **Estratégias** | `GET /strategy/list` | `Strategy[]`, `PayoffResult` | Estratégias pré-definidas com payoff visual |
| **Risco** | `POST /risk/exposure` | `RiskExposure`, `VaR`, `Greeks` | Exposição de carteira, cenários de perda |
| **Backtesting** | `POST /backtest/execute` | `BacktestConfig`, `BacktestResult` | Execução em Turso, pode ser assíncrono |
| **Jarbas/Assistente** | `POST /jarbas/query` | `JarbasQuery`, `JarbasResponse` | Contexto do usuário, Hermes orchestration |

#### 3.2.3 Migração de Dados Demonstrativos → Reais

**Passos**:

1. **Manter modo demo como fallback**:
   ```ts
   // Em cada service, tentativa de endpoint real + fallback demo
   try {
     const realData = await realEndpoint();
     return { ...realData, isDemonstrative: false };
   } catch (e) {
     const demoData = await demoEndpoint();
     return { ...demoData, isDemonstrative: true };
   }
   ```

2. **Atualizar `DemoDataBanner`** — componente já existe, só precisa ser disparado corretamente

3. **Validar `SyncStatusBar`** — deve indicar quando dados são reais vs. demo

4. **Testes de integração** — `npm test` cobrir casos de sucesso e falha da API

#### 3.2.4 Contratos de Retorno

Todos os serviços devem retornar objeto padronizado:

```ts
{
  data: T, // dados reais
  isDemonstrative: boolean, // true = dados simulados
  lastUpdated: string, // timestamp ISO
  ttl: number // time-to-live em segundos, para cache
}
```

---

## 3.3 Integração com Agentes da Legião

### 3.3.1 Arquitetura da Legião

A Legião consiste em agentes especializados que trabalham sob orquestração do Hermes Central. Cada agente tem responsabilidades definidas e opera conforme sua especialidade.

#### Agentes Identificados (5+N especialidades):

| Agente | Especialidade | Responsabilidade |
|--------|---------------|------------------|
| **Agente de Mercado** | Market Data | Cotações, volume, variação, dados em tempo real |
| **Agente de Risco** | Risk Analysis | Exposição, VaR, cenários de perda, gregos |
| **Agente de Oportunidades** | Opportunity Scanning | Scanner results, rankings, payoff analysis |
| **Agente de Eventos** | Event Intelligence | Eventos corporativos, econômicos, status CONFIRMED/RUMOR/HYPOTHESIS |
| **Agente Fundamentalista** | Fundamental Analysis | Proventos, dividendos, análise de balanço (se disponível) |
| **Agente Quantitativo** | Quantitative Models | Cálculos complexos, backtesting, simulação |
| **Agente de Portfólio** | Portfolio Management | Alocação, rebalanceamento, projeções |
| **Agente de Conformidade** | Compliance | Verificar se operações atendem às restrições de governança |

#### Orquestração (Hermes Central):

```
Hermes Central
    │
    ├─ Agente de Mercado → traz dados de cotação
    ├─ Agente de Risco → traz exposição e cenários
    ├─ Agente de Oportunidades → traz scanner/rankings
    ├─ Agente de Eventos → traz eventos com status
    └─ Consolidar → resposta unificada ao usuário
```

### 3.3.2 Integração no Frontend

**Visibilidade no Cockpit**:

- Agentes trabalham "nos bastidores" — indicadores sutis mostram quando estão ativos
- No ambiente **Análise**, agente relevante para o ativo em foco pode ser destacado
- No assistente **Jarbas**, quais agentes contribuíram são referenciados
- No ambiente **Agentes** (/agentes), lista técnica discreta para usuários avançados

**Exemplo de Integração**:

```ts
// No ambiente Análise de Ativo, ao carregar ficha do PETR4:
useEffect(() => {
  // Aciona agentes automaticamente
  agentService.analyzeAsset('PETR4').then(result => {
    setIntelligence(result.intelligence);
    setAgentsActive(result.agents); // 2-3 agentes ativos
    setLastAnalysis(result.timestamp);
  });
}, [ticker]);
```

### 3.3.3 Governança de Agentes

**5 Capacidades Proibidas Bloqueadas** (via `core/legion/governance.py`):

1. `EXECUTOR_ORDEM` — agentes não podem enviar ordens de compra/venda
2. `EXECUTAR_OPERACAO` — agentes não podem executar operações financeiras
3. `ALTERAR_PARAMETRO_CRITICO` — agentes não podem alterar parâmetros de produção
4. `INVENTAR_DADOS` — agentes não podem criar dados sintéticos como se fossem reais
5. `SUBSTITUIR_QUANT` — agentes não podem substituir autoridade quantitativa

**No Frontend**:

- Quando usuário solicita algo que exigiria capacidade proibida, Jarbas responde:
  > "Análise não inclui execução de ordens, pois capacidade de operação está bloqueada por governança da Legião."
- Indicadores sutis nos ambientes: "Agentes trabalhando dentro das restrições de governança"
- Nunca: esconder que governança existe ou que capacidades estão bloqueadas

---

## 3.4 Integração com Serviços Quantitativos

### 3.4.1 Motor Quantitativo

O motor quantitativo comprises os seguintes módulos, cada um com autoridade designada:

| Módulo | Autoridade | Testes | Funcionalidades |
|--------|------------|--------|-----------------|
| `quant/payoff.py` | Payoff | 49 testes aprovados | Lucro/prejuízo de estratégias de opções |
| `quant/greeks.py` | Greeks | Em validação | Delta, Gamma, Theta, Vega |
| `quant/risk.py` | Risk | Testes de estresse, POP | Risk, stress testing, POP (Probability of Profit) |
| `quant/costs.py` | Custos | 8 testes aprovados | Custos de operação, taxas, corretagem |
| `quant/binomial.py` | Binomial | American option pricing | Precificação por árvore binomial |
| `quant/volatility.py` | Volatility | Integração | Volatilidade implícita, histórica, superfície |
| `quant/probability.py` | Probability | Integração | Probabilidade de lucro, P&L distribution |

**Regra Frontend**: Consumir resultados — nunca replicar fórmulas.

### 3.4.2 Integração Frontend → Backend

**Exemplo: Cálculo de Payoff**

```
Frontend (CalculadoraPage)
    │
    └─→ calculatorService.calcularPayoff({
         ticker: 'PETR4',
         strike: 35.0,
         type: 'call',
         premium: 2.5,
         quantidades: 100
       })
         │
         └─→ backend FastAPI: quant/payoff.py
                   │
                   └─✅ Retorna: PayoffResult (lucro/prejuíço por preço)
                         ✅ 49 testes validam resultado
                                   │
                                   └─❌ Frontend NÃO replica fórmula Payoff
                                      NÃO implements Black-Scholes no frontend
                                      
### 3.4.3 Integração: Gregos

**Situação Atual**:

- `quant/greeks.py` em validação — ainda não 100% aprovado
- Frontend atualmente usa `PayoffChart` com gregos estimados ou vindo do backend
- **Plano**: Assim que `greeks.py` validado, integrar via `calculatorService`

**No Frontend Até a Validação**:

- Gregos exibidos como "estimativa" ou "conforme calculadora disponível"
- Tooltip explica: "Gregos calculados conforme modelo em validação"
- Quando `greeks.py` aprovado: integração total via `calculatorService`

**Integração Assim Validad**:

```ts
// No frontend, após validação de greeks.py:
const result = await calculatorService.calcularGreeks({
  ticker: 'PETR4',
  strike: 35.0,
  type: 'call',
  premia: 2.5,
  prazo_dias: 30
})

// Result structure:
// {
//   delta: 0.45,
//   gamma: 0.08,
//   theta: -0.15,
//   vega: 0.35,
# status: 'validated', // 'validated' | 'estimated' | 'unavailable'
// fonte: 'quant/greeks.py' // rastreabilidade
```

### 3.4.4 Outras Integrações Quantitativas

| Integração | Status | Endpoint/Service | Observações |
|------------|--------|------------------|-------------|
| Cálculo de custos | ✅ | `calculatorService.calcularCustos()` | 8 testes aprovados |
| Precificação Americana (binomial) | ✅ | `calculatorService.precificacaoAmericana()` | Integração existente |
| Volatilidade implícita | ✅ | `calculatorService.calcularVolatilidade()` | Integração existente |
| Probabilidade de lucro | ✅ | `calculatorService.calcularProbabilidade()` | Integração existente |
| Stress testing | ✅ | `riskService.stressTest()` | Cenários de mercado adversos |
| POP (Probability of Profit) | ✅ | `riskService.calcularPop()` | Retornado em percentual |

---

## 3.5 Event Intelligence e Verification no Frontend

### 3.5.1 Integração dos Módulos P2.2-A

Os módulos `core/strategic/event_intelligence.py` e `core/strategic/event_verification.py` implementados na MISSÃO P2.2-A estão integrados no frontend:

**6 Status de Confirmação**:
| Status | Sigla | Significado | Quando Apresentar |
|--------|-------|-------------|-------------------|
| **CONFIRMED** | ✅ | Evento confirmado | Dados oficiais, comunicação da empresa |
| **UNDER_VERIFICATION** | ⚠️ | Em verificação | Dados preliminares, ainda sendo apurados |
| **RUMOR** | 📢 | Não confirmado | Boatos, fontes anônimas, não verificados |
| **HYPOTHESIS** | 💭 | Hipótese | Mercado especulando, sem data definida |
| **PROJECTION** | 📊 | Projeção | Cenário otimista/pessimista com premissas |
| **OPINION** | 💬 | Opinião | Agente ou especialista emite visão |

**Integração no Frontend**:

```ts
// No ambiente Oportunidades ou Inteligência:
const eventos = await eventIntelligence.getUltimosEventos()

// Mapear status para apresentação:
eventos.map(evento => ({
  ...evento,
  statusApresentacao: mapearStatus(evento.status),
  classeCss: classeDoStatus(evento.status)
}))
```

**Exemplo de Apresentação no Cockpit**:

> "Eventos recentes:
> 1. ✅ Anúncio de resultados da empresa X - CONFIRMED
> 2. ⚠️ Indicadores macroeconômicos preliminares - UNDER_VERIFICATION
> 3. 📢 Rumor de mudança de controle - RUMOR
> 4. 💭 Hipótese de corte de Selic - HYPOTHESIS"

### 3.5.2 Event Verification no Cockpit

**Integração**:

- Botão "Verificação" em eventos apresentados
- Modal/show mais detalhes sobre como o evento foi verificado
- Fontes da verificação (quais agentes, quais dados foram utilizados)
- Nível de confiança apresentado visualmente

**Exemplo**:

```
Evento: "Mudança de comando na empresa Y"
Status: UNDER_VERIFICATION
Fontes: "Analista de mercado X, dados preliminares do balanço"
Confiança: "Média - 2 fontes independentes confirmam fatos básicos"
```

---

## 3.6 Segurança e Integridade da Integração

### 3.6.1 Proteção de Rotas

- Todas as chamadas de serviço passam por `apiClient` com interceptors
- Tokens de autenticação adicionados automaticamente pelos interceptors
- Rotas sensíveis (agentes, configurações, portfólio) exigem sessão ativa
- `Session timeout` → logout automático com aviso prévio

### 3.6.2 Dados Sensíveis

- Nunca exibir credenciais ou chaves de API no frontend
- Dados de carteira sensíveis apenas em áreas autenticadas
- Dados demonstrativos sempre claramente marcados (`isDemonstrative: true`)
- Variáveis de ambiente nunca hardcoded no frontend (`config.ts` lê env vars no momento do build)

### 3.6.3 Validação de Dados

- Todos os serviços retornam `isDemonstrative: boolean`
- Componente `DemoDataBanner` exibe quando dado for simulado
- `SyncStatusBar` indica status de sincronização
- Nenhum dado antigo é servido como se fosse tempo real (`NetworkOnly` no Service Worker para `/api/*`)

### 3.6.4 Contratos de Erro

Erros dos serviços seguem padrão:

```ts
{
  error: string, // mensagem descriptiva
  code: string, // código do erro (VALIDATION, NOT_FOUND, SERVICE_UNAVAILABLE, etc.)
  fallback: boolean, // se deve usar dados demo como fallback
  retry: boolean, // se deve tentar novamente
}
```

---

## 3.7 Plano de Migração para Backend Real

### 3.7.1 Fase 1 — Documentação e Preparação (ETAPA ZERO - Concluída)

- ✅ Contratos TypeScript documentados (`src/types/`)
- ✅ Adaptadores DTO mapeados (`src/adapters/`)
- ✅ 17 serviços listados com integrações identificadas
- ✅ Motor quantitativo mapeado com autoridades
- ✅ Event Intelligence/Verification integrados (P2.2-A)

### 3.7.2 Fase 2 — Atualização de Serviços (P3-D)

1. Atualizar `marketService` para apontar para endpoints FastAPI reais
2. Implementar fallback demo em todos os serviços
3. Validar que `DemoDataBanner` dispara corretamente
4. Testar `SyncStatusBar` com dados reais

### 3.7.3 Fase 3 — Integração de Agentes (P3-E)

1. Conectar Hermes Central orchestration no Jarbas
2. Implementar visibilidade discreta de agentes ativos
3. Integrar Event Intelligence/Verification na área de inteligência
4. Validar que governança bloqueia capacidades proibidas

### 3.7.4 Fase 4 — Validação e Deploy (P3-F/H)

1. Testes de integração completos (todos os 17 serviços com backend real)
2. Testes de regressão (todas as 19 rotas originais ainda funcionam)
3. Testes de acessibilidade e performance
4. Deploy monitorado com rollback planjado se necessário

---

## 4. Resumo de Integrações

| Área | Status Atual | Próximos Passos |
|------|-------------|-----------------|
| **TypeScript Contratos** | ✅ Documentados em `src/types/` | Manter como base para integração real |
| **Adaptadores DTO** | ✅ `src/adapters/` configurados | Usar na Fase 2 ao conectar endpoints reais |
| **17 Serviços Frontend** | ✅ Implementados | Atualizar para endpoints FastAPI reais (Fase 2) |
| **Motor Quantitativo** | ✅ 7 módulos com authorities designadas | Integrar `greeks.py` assim validado (Fase 3) |
| **Event Intelligence** | ✅ 6 status implementados (P2.2-A) | Apresentar no Cockpit área de inteligência (Fase 3) |
| **Event Verification** | ✅ Implementado (P2.2-A) | Integrar modal de detalhes no Cockpit (Fase 3) |
| **Integração Backend** | ⚠️ Dados demonstrativos atuais | Migração Fase 2: apontar para endpoints reais |
| **Integração Agentes** | ⚠️ Orquestração Hermes existente | Realizar conectividade no Cockpit (Fase 3) |
| **Governança** | ✅ 5 capacidades bloqueadas | Manter visibilidade no Jarbas (Fase 3) |
| **Segurança** | ✅ Interceptors, NetworkOnly, demonstração marcada | Manter e estender (Fase 4) |

---

## 5. Próximos Passos

1. ✅ **Inventário módulos** — concluído (Documento 02)
2. ✅ **Diagnóstico UX/UI** — concluído (Documento 03)
3. ✅ **Arquitetura navegação** — concluído (Documento 04)
4. ✅ **Design System** — concluído (Documento 05)
5. ✅ **Arquitetura Cockpit** — concluído (Documento 06)
6. ✅ **Integração Jarbas/Hermes/voz** — concluído (Documento 07)
7. ✅ **Integração Backend/Agentes** — concluído (Documento 08)
8. ⏳ **Plano Implementação** — Documento 09 (próximo: definir fases A-H detalhadas)
9. ⏳ **Testes Regressão** — validar todas as 19 rotas ainda funcionam
10. ⏳ **Validação Mobile/Desktop** — testar em todas as resoluções

---
*Documento gerado como parte da ETAPA ZERO da MISSÃO P3. Apenas documentação — sem alterações de código, commits ou deploys.*