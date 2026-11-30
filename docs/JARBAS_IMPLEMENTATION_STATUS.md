# Jarbas — Estado de Implementação e Rastreabilidade

> Evidências: suíte `pytest` executada em 30/11/2026 → **652 aprovados, 0 falhas** (533s).
> Branch `feature/jarbas-ecosystem-docs`, base `5f5d002` (`feature/b3-intelligence-core`).

## 1. O que já existia (reaproveitado)

- Orquestrador determinístico, especialistas, ferramentas com allowlist, memória e RAG.
- Provedores de IA com fallback, cooldown, orçamento e `probe` sanitizado.
- Motor quantitativo completo (Black-Scholes, binomial, gregas, payoff independente, risco).
- Fontes de dados (brapi, cotahist, b3_eventos, composite) + normalização/validação.
- 10 migrations Turso; 30+ arquivos de teste; hardening e deploy bundle testados.
- Docs existentes: `agentes-estado.md`, `catalogo-ferramentas-agentes.md`,
  `fontes-de-dados.md`, `quant-convencoes.md`, `laboratorio.md`, `FASE0_AUDITORIA...md`.

## 2. O que foi implementado neste ciclo

- Documentação consolidada `JARBAS_*` com evidências reais (este repositório).
- Branch de trabalho isolado e reversível; nenhum arquivo de código alterado.

## 3. Matriz de rastreabilidade (requisito → módulo → teste → evidência)

| Requisito | Módulo/Arquivo | Rota | Teste | Estado |
|---|---|---|---|---|
| Orquestração | `app/agents/orchestrator.py` | `/api/jarbas/chat` | `test_agents.py`, `test_jarbas.py` | Operacional |
| Especialistas | `app/agents/specialists.py` | `/api/jarbas/chat` | `test_agents.py` | Operacional |
| Ferramentas/allowlist | `app/agents/tools.py` | `/api/jarbas/chat` | `test_agents.py` | Operacional |
| Provedores + fallback | `app/jarbas/providers.py` | `/api/jarbas/*` | `test_jarbas.py`, `test_jarbas_evals.py` | Operacional |
| Memória | `app/agents/memory_manager.py` | `/api/jarbas/*` | `test_jarbas.py` | Operacional |
| RAG | `app/rag/*` | `/api/jarbas/documents/*` | `test_rag.py`, `test_rag_api.py` | Operacional |
| Motor quant | `quant/*` | `/api/lab/*`, `/api/scanner` | `test_quant.py`, `test_independent_payoff.py` | Operacional |
| Payoff independente | `quant/independent_payoff.py` | `/api/lab/*` | `test_independent_payoff.py` | Operacional |
| Ranking de oportunidades | `quant/*` + `app/service.py` | `/api/scanner`, `/api/lab/ranking` | `test_quant.py`, `test_lab.py` | Operacional |
| Cadastro de ativos | `data/seeds`, `db/migrations`, `scripts` | `/api/assets/*` | `test_seed_assets.py`, `test_cotahist.py` | Operacional |
| Dados de opções | `data/providers/*` | `/api/assets/{}/chain` | `test_api.py`, `test_data_fabric.py` | Operacional |
| Risco | `quant/risk.py`, `agents/risk_*` | `/api/settings/risk` | `test_strategies_risk.py` | Operacional |
| Persistência | `db/*` + Turso | várias | `test_carteira.py`, `test_api.py` | Operacional |
| Segurança | `app/auth.py`, `vercel.json` | todas `/api/*` | `test_hardening.py` | Operacional |
| Observabilidade | `/api/jarbas/diagnose`, `/api/status` | — | `test_jarbas.py` | Operacional |
| Sem ordens financeiras | escopo (só análise) | — | `test_hardening.py` | Garantido |

## 4. Pendências / Bloqueios

- **Lista de 220 projetos**: não consta nesta sessão. A auditoria de kits existente é a
  `AUDITORIA_FINAL_139_KITS.md` (139 kits). Ver `JARBAS_220_PROJECTS_AUDIT.md`.
- **MCP**: aguardando seleção/avaliação (nenhum servidor acoplado).
- **Deploy em produção**: depende de autorização expressa (regra do projeto).
- **E2E**: não executado neste ciclo (requer navegador/ambiente dedicado).

## 5. Custos e dependências

- Provedores: OpenRouter (free tier, sujeito a limites), Gemini, Groq, Hermes/auto-hospedado.
- Infra: Vercel (hobby/pro) + Turso. Sem contratação nova neste ciclo.

## 6. Riscos

- Cota gratuita pode esgotar (429) → fallback automático mitiga.
- Dados de mercado dependem de provedor externo autorizado; atraso é sinalizado.
- Engenharia reversa: mitigada por segredos só no backend e CSP; não há proteção absoluta.

## 7. Estado do Git

- Branch `feature/jarbas-ecosystem-docs` (base `5f5d002`). Commit incrementado contendo
  a documentação `JARBAS_*`. `main`/PR não tocados.

## 8. Próximo passo executável

1. Revisar `JARBAS_220_PROJECTS_AUDIT.md` e a auditoria de 139 kits.
2. Selecionar MCP e submeter à avaliação de segurança.
3. Criar testes E2E (Playwright) para o fluxo Jarbas.
4. Após aprovação, promover deploy.