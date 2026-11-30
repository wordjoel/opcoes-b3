# Jarbas — Auditoria de Projetos de Referência (220 / 139 kits)

## 1. Nota de escopo e rastreabilidade

A "lista de 220 projetos" citada no prompt mestre **não está presente nesta sessão**.
A auditoria de kits efetivamente existente no projeto é a **`AUDITORIA_FINAL_139_KITS.md`**
(139 kits, 4 categorias). Este documento:
- registra a **metodologia** e o **esquema de classificação** para expandir 139 → 220;
- classifica os projetos citados explicitamente no prompt;
- **não inventa** licenças, atividade ou compatibilidade (registra NÃO VERIFICADO quando faltam dados).

## 2. Esquema de classificação

- **A — REAPROVEITAR**: integrar direto (código/serviço).
- **B — ADAPTAR**: aproveitar código/módulo/arquitetura.
- **C — REFERÊNCIA**: aproveitar ideias/padrões/metodologias.
- **D — DESCARTAR**: sem benefício ou incompatível.
- **E — AGUARDAR**: depende de credencial/licença/infra/validação.

## 3. Projetos citados no prompt (decisão técnica)

| Projeto | Categoria | Decisão | Justificativa |
|---|---|---|---|
| NousResearch/hermes-agent | Orquestração | **C** (referência) + **E** | Já usado como provedor compatível; não instalar como runtime (Python, shell/code-exec) contra a regra de segurança. |
| All-Hands-AI/OpenHands | Agentes | **C** | Ideias de loop de agente; execução irrestrita é incompatível. |
| anomalyco/opencode | Dev | **C** | Padrões de orquestração; não acoplar. |
| OpenInterpreter/open-interpreter | Dev | **D** | Execução de código irrestrita — incompatível com segurança. |
| Aider-AI/aider | Dev | **C** | Padrões de edição assistida; fora do escopo de opções. |
| agentic-design-patterns | Padrões | **C** | Referência de design de agentes. |
| continuedev/continue | Dev | **C** | Referência de extensibilidade. |
| cline/cline | Dev | **C** | Referência. |
| browser-use/browser-use | Automação | **E** | Automação de browser; avaliar segurança antes. |
| anthropics/claude-cookbooks | Docs | **C** | Receitas de prompts/ferramentas. |
| anthropics/claude-quickstarts | Docs | **C** | Referência. |
| Shubhamsaboo/awesome-llm-apps | RAG | **C** | Catálogo de padrões. |
| punkpeye/awesome-mcp-servers | MCP | **E** | Inventário MCP; seleção + avaliação de segurança pendente. |
| open-jarvis/OpenJarvis | Memória | **C** | Ideias de memória; verificar licença (NÃO VERIFICADO). |
| opendatalab/MinerU | Dados | **E** | Extração de PDF; depende de infra. |
| openviking/OpenViking | Dados | **E** | Verificar licença/uso (NÃO VERIFICADO). |
| openobserve/openobserve | Observabilidade | **E** | Implantação a justificar; hoje há `/api/jarbas/diagnose`. |
| goauthentik/authentik | Segurança | **E** | SSO; depende de infra. |
| Cloudflare/security-audit-skill | Segurança | **C** | Metodologia de auditoria. |
| apache/superset | Visualização | **E** | BI; depende de infra. |
| bruin-data/ingestr | Dados | **E** | Ingestão; avaliar. |

## 4. Diretriz de expansão 139 → 220

Para cada novo item, registrar: nome, organização, URL oficial, categoria, descrição,
licença, manutenção, última atividade, linguagens, dependências, infra, custo, credencial,
risco de segurança, compatibilidade, aplicação no Jarbas, decisão (A–E) e evidência.
Quando um dado não puder ser verificado, marcar **NÃO VERIFICADO**. Não colapsar duplicidades
nem tratar modelos/produtos comerciais como repositórios Git.

## 5. Princípio de segurança (inegociável)

Nenhum projeto que exija execução irrestrita (shell, code-exec, acesso amplo a arquivos/rede)
é integrado diretamente. A prioridade é inteligência coordenada e segura, não quantidade de agentes.