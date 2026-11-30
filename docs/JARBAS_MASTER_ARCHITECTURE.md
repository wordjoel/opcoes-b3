# Jarbas — Arquitetura Mestre do Ecossistema

> Documento consolidado de auditoria e arquitetura. Base: repositório full-stack
> `B3-OPCOES-PRO` (branch `feature/b3-intelligence-core`, commit-base `5f5d002`).
> Evidências obtidas por leitura de código e execução da suíte de testes (652 aprovados).

## 1. Definição

**Jarbas é o nome de todo o ecossistema** (orquestradores, agentes, ferramentas, memória,
modelos, MCP, motor quantitativo, monitoramento, dados, execução e interfaces).
**Hermes é a tecnologia de referência** para a camada central de orquestração — não é um
produto separado. O Hermes já está integrado como um dos provedores compatíveis com
`/chat/completions` (ver `app/jarbas/providers.py`, `HERMES_BASE_URL`).

## 2. Camadas (código real)

| Camada | Local | Estado |
|---|---|---|
| API FastAPI | `app/main.py` (router `/api`) | Operacional |
| Orquestrador Jarbas | `app/agents/orchestrator.py` | Operacional |
| Especialistas determinísticos | `app/agents/specialists.py` | Operacional (scanner, lab, risco) |
| Ferramentas dos agentes | `app/agents/tools.py` | Operacional (allowlist por área) |
| Memória | `app/agents/memory_manager.py` | Operacional |
| Provedores de IA | `app/jarbas/providers.py` | Operacional (fallback + orçamento) |
| RAG | `app/rag/{embedding,ingest,retriever}.py` | Operacional |
| Motor quantitativo | `quant/*` (15 módulos) | Operacional, determinístico |
| Fontes de dados | `data/providers/*` (brapi, cotahist, b3_eventos, composite) | Operacional |
| Normalização/validação | `data/{normalizer,validators}.py` | Operacional |
| Núcleo | `core/*` (bus, clock, config, retry, calendario_b3, exceptions) | Operacional |
| Persistência | `db/*` + `db/migrations` (10) + Turso | Operacional |
| Segurança | `app/auth.py`, `vercel.json` (CSP/headers), `.env` server-side | Operacional |

## 3. Ciclo do orquestrador (evidência: `orchestrator.py`)

`run()` executa, em ordem:
1. `specialists_for(question, context)` → áreas aplicáveis.
2. `tool_names_for(...)` → allowlist de ferramentas (intenções fixas + hedge + rag/memoria).
3. `tools_by_name(...)` filtra as ferramentas permitidas.
4. Memória (`memory.recall/render`) e RAG (`retriever`) montam contexto rotulado.
5. Cada ferramenta roda; falha vira `INDISPONÍVEL`, nunca texto financeiro falso.
6. `ProviderManager.complete(...)` delega ao LLM (fallback, orçamento, cooldown).
7. Retorna `AgentResult` com provedor, modelo, tokens, latência, ferramentas e plano.

**Regra central:** o LLM só gera texto; cálculos e decisões vêm de funções determinísticas.

## 4. Especialistas (evidência: `specialists.py`)

| Especialista | Nome | Ferramentas | Critério |
|---|---|---|---|
| Mercado | `scanner` | mercado, rag, memoria | Cotações/Scanner com rótulo REAL/HISTÓRICO/CALCULADO |
| Laboratório | `lab` | travas, rag, memoria | Payoff/ranking hipotéticos (não executados) |
| Risco | `risco` | hedge_risco, carteira, decisoes, rag, memoria | Decisão APROVADA/REPROVADA/INCOMPLETA é das regras fixas |

Os especialistas **não chamam modelo próprio**; apenas reconhecem a área, limitam
ferramentas e acrescentam nota ao prompt.

## 5. Provedores de IA (evidência: `providers.py`)

Ordem padrão: **OpenRouter → Gemini → Groq → Hermes → Personalizado**.
- Só existe provedor com chave em env var do servidor (nada vai ao navegador).
- Fallback automático com cooldown por tipo de erro (429 cota, 402 saldo, 401/403 chave, 5xx).
- Orçamento total por pergunta (45s) e por chamada (25s); no máx. 2 tentativas só em falha transitória.
- `probe()` sanitizado (nunca expõe URL/chave/cabeçalho).
- Modelos gratuitos do OpenRouter são lista tentada em ordem (não são garantia de gratuidade).

## 6. Motor quantitativo (evidência: `quant/`)

Módulos: `pricing/black_scholes.py`, `pricing/binomial.py`, `greeks.py`, `payoff.py`,
`independent_payoff.py`, `probability.py`, `risk.py`, `strategies.py`, `structure.py`,
`volatility.py`, `iv_rank.py`, `open_interest.py`, `calendar_spreads.py`, `costs.py`,
`portfolio.py`, `regime.py`, `lab.py`. Convenções em `docs/quant-convencoes.md`.
Probabilidades são estimativas com metodologia explícita; nunca garantias.

## 7. Dados (evidência: `data/`)

Provedores: `brapi`, `cotahist` (histórico B3), `b3_eventos`, `composite`.
Normalização e validação dedicadas; `DataInsufficientError` produz estado explícito de
dados insuficientes. Fontes e horários são registrados (ver `docs/fontes-de-dados.md`).

## 8. Segurança (evidência: `providers.py`, `vercel.json`, `.env.example`)

- Segredos só no backend (TURSO_*, chaves de IA, SESSION_SECRET, CRON_SECRET, APP_PASSWORD_HASH).
- CSP rígida, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`.
- URLs de provedores validadas (recusa 169.254.x, metadata, http não-local, credenciais na URL).
- Rotas protegidas por sessão (`dependencies=protected`); rate limiting via Vercel.
- Política de dados: enviar a provedores externos apenas o necessário; nunca código-fonte
  privado, dados de usuários ou credenciais. (Detalhes em `JARBAS_SECURITY_POLICY` consolidada
  na seção 8 e no arquivo dedicado quando criado.)

## 9. MCP

Não há servidores MCP acoplados neste repositório. Camada de ferramentas já existe
(`app/agents/tools.py`) com allowlist por agente; MCP fica **AGUARDAR** (depende de seleção
e avaliação de segurança). Ver `JARBAS_MCP_INVENTORY`.

## 10. Implantação

Vercel full-stack (`vercel.json`): build Vite + função Python `api/index.py`, região `gru1`,
cron diário `/api/cron/scan`. Env vars de produção já configuradas. Deploy depende de
autorização expressa (ver `JARBAS_DEPLOYMENT_GUIDE`).

## 11. Rastreabilidade

Ver `JARBAS_IMPLEMENTATION_STATUS.md` (matriz requisito → módulo → teste → evidência).