# Arquitetura do Frontend — B3 Opções Pro

## 1. Visão Geral

O frontend do **B3 Opções Pro** foi projetado com arquitetura modular em camadas para funcionar em smartphones, tablets, desktop e como PWA instalável, permitindo evolução independente de cada módulo e substituição progressiva dos dados demonstrativos pelos serviços reais do backend FastAPI + Turso via Kilo Code.

## 2. Estrutura de Diretórios

```
/public/
  icon.svg                        # Ícone vetorial principal
  apple-touch-icon.png            # Ícone PNG 180x180 para iOS Safari
  pwa-192x192.png                 # Ícone PNG 192x192 (any)
  pwa-512x512.png                 # Ícone PNG 512x512 (any)
  pwa-maskable-512x512.png        # Ícone PNG 512x512 com margem segura (maskable)
/docs/
  ARQUITETURA_FRONTEND.md         # Este documento
  INTEGRACAO_BACKEND.md           # Guia de integração FastAPI/Turso para Kilo Code
  PWA_E_TESTES.md                 # Especificação PWA, limitações iOS e verificação
/src/
  types/                          # Contratos TypeScript de domínio (market, scanner, strategy, universe, dividends, rankings, portfolio, risk, backtest, jarbas, api)
  adapters/                       # Adaptadores DTO (snake_case FastAPI -> camelCase UI)
  services/                       # Camada HTTP e serviços desacoplados da UI (apiClient, marketService, universeService, dividendsService, calculatorService, portfolioService, scannerService, jarbasService, etc.)
  data/                           # Conjunto demonstrativo local explicitamente sinalizado (demoMarketData.ts e demoExtendedData.ts)
  utils/                          # Motor Black-Scholes, formatadores PT-BR e exportadores CSV/PDF
  hooks/                          # Hooks de PWA, status online/offline e preferências visuais + personalização de painéis
  contexts/                       # ThemeContext (Modo Claro e Modo Escuro com glassmorphism)
  components/
    layout/                       # AppShell (com Pesquisa Global Ctrl+K), Sidebar (14 módulos + complementares), MobileNav e navigation.ts
    common/                       # GlobalAssetSearch, SyncStatusBar, PayoffChart, CandlestickChart, MetricCard, DataStateView, MarketCenterBackdrop, PWAInstallButton
    pages/                        # Páginas completas dos 14 módulos principais, 4 complementares e versão enxuta /lite
```

## 3. Navegação Adaptativa e Busca Global

- **Desktop (`lg+`):** Menu lateral (`Sidebar`) com os **14 módulos principais** (`Dashboard`, `Rastreador de Ativos`, `Universo B3`, `Scanner`, `Estratégias`, `Rankings`, `Dividendos`, `Calculadoras`, `Laboratório`, `Carteira`, `Backtesting`, `Jarbas IA`, `Agentes`, `Configurações`), links complementares (`Análise de Ativos`, `Gestão de Risco`, `Monitoramento`, `Relatórios`) e acesso rápido à versão **PWA Enxuta (`/lite`)**.
- **Mobile (`< lg`):** Barra inferior (`MobileNav`) para acesso imediato aos fluxos principais (`Dashboard`, `Rastreador`, `Scanner`, `Carteira` e menu completo) + barra de pesquisa global persistente.
- **Pesquisa Global (`GlobalAssetSearch`):** Atalho `Ctrl+K` / `Cmd+K` no cabeçalho com navegação imediata para a ficha detalhada (`/ativos/:ticker`) ou envio para o Rastreador (`/rastreador?q=`).

## 4. Princípios Arquiteturais e Honestidade Analítica

1. **Separação Estrita UI / Serviços / Contratos**: Nenhum componente de página executa `fetch` diretamente; toda comunicação passa por `src/services/*` e `src/services/apiClient.ts`.
2. **Transparência de Dados**: Dados demonstrativos carregam `isDemonstrative: true` e exibem `DemoDataBanner` + `SyncStatusBar`. Cotações antigas nunca são servidas pelo Service Worker como se fossem tempo real (`NetworkOnly` para `/api/*`).
3. **Integridade de Simulação vs. Histórico vs. Projeção**: O Laboratório e as Calculadoras distinguem explicitamente simulações matemáticas (Black-Scholes-Merton) e projeções compostas de resultados históricos reais (exclusivos do Backtesting integrado ao Turso).
4. **Sem Execução Artificial de Agentes**: O módulo `Agentes` e o `Jarbas IA` exibem estado real (`aguardando_backend`) quando desconectados.
5. **Escopo Exclusivo de Análise e Simulação**: Nenhuma tela realiza envio de ordens ou execução em corretoras.

## 5. Manutenção e Qualidade

- **Código morto removido**: as páginas legadas duplicadas em `src/pages/*` e os gráficos de
  `src/components/charts/*` (não referenciados pelas rotas ativas) foram excluídos. As páginas
  ativas vivem em `src/components/pages/*` e usam `components/common/CandlestickChart` e
  `components/common/PayoffChart`.
- **Dependências**: removidas `@google/genai`, `express`, `dotenv`, `@types/express` e
  `lightweight-charts` (sem uso). `esbuild` alinhado a `^0.28` para resolver o conflito de peer
  deps com o Vite 8 (`npm install` funciona sem `--legacy-peer-deps`).
- **Testes**: `vitest` + jsdom + Testing Library. Comandos `npm test` (run) e `npm run test:watch`.
  Cobertura inicial do núcleo numérico, formatadores e um componente crítico.
- **Performance**: rotas carregadas sob demanda (`React.lazy`) e `manualChunks` separando
  `charts` (recharts/d3), `icons` (lucide) e `react-vendor`.
