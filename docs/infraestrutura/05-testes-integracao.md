# 05 — Testes de Integração ORÁCULO

## 1. Introdução

Esta seção dokumenta os 10 testes obrigatórios da Missão 02 para validar a persistência fundamental e a integração de infraestrutura do ORÁCULO. Estes testes **devem ser executados** e validados antes de avançar para a Missão 03.

**Regra crítica:** Não avançar enquanto a persistência fundamental não estiver comprovada.

---

## 2. Cenários de Teste Obrigatórios

### Teste 1: Conexão com Turso

**Objetivo:** Verificar se o frontend consegue se conectar ao banco Turso e dados são retornados corretamente.

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Configurar `.env` com `VITE_TURSO_DATABASE_URL` e `VITE_TURSO_AUTH_TOKEN` | Credenciais carregadas sem erro |
| 2 | Rodar `npm run dev` (ou build + preview) | A aplicação inicializa sem erros de "Turso unavailable" |
| 3 | Acessar rota que requer dados do Turso (ex: lista de livros) | Dados reais são retornados (ou `isDemonstrative: true` se sem credenciais) |
| 4 | Verificar no console do navegador | Nenhum erro `401`, `403` ou `connection refused` relacionado ao Turso |

**Critério de Passagem:** ✅ Conexão estabelecida ou fallback gracefully para modo demonstração com `isDemonstrative: true` e mensagem clara ao usuário.

**Critério de Falha:** ❌ Erro silencioso, dados fictícios passados como reais, ou aplicação quebra completamente.

---

### Teste 2: Criação de Livro

**Objetivo:** Validar que um novo livro pode ser criado e persistido no Turso.

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Fazer login (ou simular usuário autenticado) | Usuário está autenticado no sistema |
| 2 | Preencher formulário de novo livro com título e gênero | Formulário validado e submetido |
| 3 | Clicar em "Criar livro" | Requisição `POST /api/books` enviada |
| 4 | Verificar resposta do backend | `{ success: true, data: { id, title, status: 'draft' }, isDemonstrative: false }` |
| 5 | Verificar no Turso (via prisma studio ou dashboard) | Novo livro está persistido com o título informado |
| 6 | Recarregar página | Livro ainda está presente (persistência confirmada) |

**Critério de Passagem:** ✅ Livro criado, persistido no banco e sobrevive recarregamento.

**Critério de Falha:** ❌ Livro criado mas não persiste, erro de RLS (permissão negada), ou dado some após recarregar.

---

### Teste 3: Atualização de Briefing

**Objetivo:** Validar que o briefing editorial pode ser salvo e recuperado.

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Criar um livro (ou usar existente) | Contexto de livro estabelecido |
| 2 | Acessar tela de briefing e preencher campos: tema, público-alvo, tom | Formulário preenchido |
| 3 | Clicar em "Salvar briefing" | Requisição `POST /api/briefing` enviada |
| 4 | Verificar resposta do backend | `{ success: true, data: { id, bookId, theme, updatedAt } }` |
| 5 | Navegar para outra tela e voltar | Dados do briefing ainda estão preenchidos |
| 6 | Verificar no Turso | Registro `Briefing` existe com os dados corretos |

**Critério de Passagem:** ✅ Briefing salvo, recuperado após navegação e persistido no banco.

**Critério de Falha:** ❌ Dados perdidos após navegar, briefing não salva (erro de validação sem mensagem), ou dado algum de campo não persiste.

---

### Teste 4: Salvamento de Capítulo

**Objetivo:** Validar que o conteúdo de um capítulo pode ser salvo com auto-save e confirmação posterior.

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Estar na tela de editor de um capítulo existente | Editor aberto com conteúdo |
| 2 | Digitar novo conteúdo no editor | Conteúdo digitado em tempo real |
| 3 | Aguardar auto-save (padrão: 30s) ou salvar manualmente | Indicador `auto-saving` aparece e desaparece |
| 5 | Verificar no Turso (ou banco local) | Conteúdo do capítulo atualizado com o novo texto |
| 6 | Verificar `updatedAt` foi atualizado | Timestamp refletindo hora da salvação |

**Critério de Passagem:** ✅ Conteúdo salvo, `updatedAt` atualizado, dado persiste após recarregar.

**Critério de Falha:** ❌ Auto-save não funciona, conteúdo some após recarregar, `updatedAt` não atualiza, ou erro de permissão ao salvar.

---

### Teste 5: Salvamento de Página

**Objetivo:** Validar salvamento de página (ou segmento de conteúdo dentro de um capítulo).

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Estar em modo de edição de página dentro de um capítulo | Interface de página ativa |
| 2 | Fazer alterações de formatação ou texto | Alterações feitas visualmente |
| 3 | Salvar página (botão "Salvar página" ou auto-save) | Requisição enviada ao backend |
| 4 | Verificar confirmação | Toast de sucesso: "Página salva" ou indicador visual |
| 5 | Verificar no banco de dados | Novo registro ou atualização no registro da página |

**Critério de Passagem:** ✅ Página salva com confirmação ao usuário e dado persistido.

**Critério de Falha:** ❌ Salvação silenciosa (nenhum feedback), dado não persiste, ou toast de erro sem detalhes.

---

### Teste 6: Recuperação de Página

**Objetivo:** Validar que o conteúdo de uma página é recuperado corretamente ao recarregar a página ou acessar de outro dispositivo.

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Ter salvado conteúdo em uma página (Teste 5) | Dado salvo previamente |
| 2 | Recarregar a página do navegador | Navegação reiniciada |
| 3 | Verificar se o conteúdo reaparece automaticamente | Conteúdo recuperado do `localStorage` ou Turso |
| 4 | Caso não recupere automaticamente, clicar em "Restaurar" ou "Carregar projeto" | Recuperação manual bem-sucedida |

**Critério de Passagem:** ✅ Conteúdo recuperado após recarregar ou via ação manual do usuário.

**Critério de Falha:** ❌ Conteúdo some completamente, só some parte do conteúdo, ou recuperação requer dados que o usuário não tem acesso.

---

### Teste 7: Atualização de Aprovação

**Objetivo:** Validar fluxo de aprovação de capítulo/página (status: draft → approved).

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Ter um capítulo em status `draft` | Capítulo criado, mas não aprovado |
| 2 | Acessar tela de aprovação/revisão | Interface de aprovação disponível |
| 3 | Clicar em "Aprovar" ou "Publicar" | Requisição `PATCH /api/chapters/:id` com status `approved` |
| 4 | Verificar resposta do backend | `{ success: true, data: { id, status: 'approved', approvedAt } }` |
| 5 | Verificar no Turso | Capítulo tem status `approved` e timestamp de aprovação |

**Critério de Passagem:** ✅ Capítulo aprovado, status atualizado no banco e timestamp registrado.

**Critério de Falha:** ❌ Aprovação não muda status, erro de permissão (usuário não é autor/admin), ou aprovação silenciosa sem feedback ao usuário.

---

### Teste 8: Recuperação após Reinicialização

**Objetivo:** Validar que todo projeto do usuário é recuperado corretamente após reinicialização completa da aplicação (fechar navegador, terminar sessão, voltar).

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Estar trabalhando em um projeto com múltiplas alterações não salvas | Múltiplos capítulos editados, briefing preenchido, blueprint definido |
| 2 | Fechar o navegador completamente | Processo do navegador encerrado |
| 3 | Reabrir o navegador e acessar a aplicação | A aplicação inicializa |
| 4 | Navegar até o projeto trabalhado | Projeto deve ser carregado |

| Passo | Ação | Esperado |
|-------|------|----------|
| 5 | Verificar quais dados foram recuperados | - Briefing: ✓ ou ✗<br>- Blueprint: ✓ ou ✗<br>- Capítulos com conteúdo: ✓ ou ✗<br>- Configurações de UI: ✓ ou ✗ |

**Critério de Passagem:** ✅ Pelo menos 80% dos dados do projeto são recuperados (breffing + capítulos com conteúdo mínimo).

**Critério de Falha:** ❌ Perda total de dados (tudo marcado ✗), ou recuperação requer ação manual do usuário que não é óbvia.

---

### Teste 9: Falha de Provedor de IA

**Objetivo:** Validar que falhas na API de IA não quebram a aplicação e o usuário é informado adequadamente.

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Estar em tela onde IA pode ser acionada (ex: "Continuar com IA") | Interface de IA disponível |
| 2 | Simular falha do provedor (ex: desativar chave API, ou usar endpoint errado) | Requisição falha |
| 3 | Verificar resposta da aplicação | Spinner para desaparecer, nenhuma mensagem de erro crítica na UI |
| 4 | Verificar mensagem ao usuário | Toast: "Serviço de IA temporariamente indisponível. Tentando novamente..." ou "IA indisponível. Modo demonstração ativado." |
| 5 | Verificar que funcionalidades não-IA continuam funcionando | Botões normais, navegação, salvamento de dados funcionam |

**Critério de Passagem:** ✅ IA falha gracefully, usuário é informado, resto da aplicação continua operacional.

**Critério de Falha:** ❌ Aplicação quebra completamente, erro de tela vermelha (red error boundary), ou funcionalidades não-IA também são afetadas.

---

### Teste 10: Recuperação após Falha

**Objetivo:** Validar que, após uma falha de provedor ou conexão, os dados do usuário são recuperados quando o serviço é restabelecido.

| Passo | Ação | Esperado |
|-------|------|----------|
| 1 | Simular falha (ex: desativar chave Gemini, desconectar do Turso) | Serviço externo indisponível |
| 2 | Realizar algumas operações (salvar capítulo, atualizar briefing) | Operações realizadas em modo off/local |
| 3 | Restabelecer conexão (reativar chave, reconectar Turso) | Conexão externa restabelecida |
| 4 | Verificar se operações pendentes são sincronizadas automaticamente | Dados salvos localmente são enviados ao backend |
| 5 | Verificar consistência dos dados após sincronização | Nenhum dado corrompido, todos os dados batem com o que estava em localStorage |

**Critério de Passagem:** ✅ Dados salvos localmente são sincronizados com o backend após reconexão, sem perda ou corrupção.

**Critério de Falha:** ❌ Dados perdidos após reconexão, sincronização causa conflitos sem resolução, ou usuário precisa limpar cache manualmente para recuperar funcionalidade.

---

## 3. Matriz de Execução de Testes

| Teste | Ambiente | Dificuldade | Dependências | Prioridade |
|-------|----------|-------------|--------------|------------|
| 1. Conexão Turso | Desenvolvimento | Baixa | `.env` configurado | ⚠️ Obrigatório (bloqueia tudo) |
| 2. Criação de Livro | Desenvolvimento | Média | Teste 1 passando | ⚠️ Obrigatório |
| 3. Atualização Briefing | Desenvolvimento | Média | Teste 1, 2 passando | ⚠️ Obrigatório |
| 4. Salvamento Capítulo | Desenvolvimento | Média | Teste 1, 2, 3 passando | ⚠️ Obrigatório |
| 5. Salvamento Página | Desenvolvimento | Média | Teste 1, 2, 3 passando | ⚠️ Obrigatório |
| 6. Recuperação Página | Desenvolvimento | Alta | Teste 1, 2, 3, 4, 5 passando | ⚠️ Obrigatório |
| 7. Atualização Aprovação | Desenvolvimento | Média | Teste 1, 2, 3, 4, 5, 6 passando | ⚠️ Obrigatório |
| 8. Recuperação Reinicialização | Desenvolvimento/Produção | Alta | Todos testes anteriores | ⚠️ Obrigatório (critério de conclusão) |
| 9. Falha Provedor IA | Desenvolvimento | Média | Configuração de IA | ⚠️ Recomendado |
| 10. Recuperação após Falha | Desenvolvimento | Alta | Teste 9, mais Teste 8 | ⚠️ Recomendado |

**Legenda:**
- ⚠️ **Obrigatório**: Devem passar antes de avançar para Missão 03
- 📋 **Recomendado**: Importante mas não bloqueia a missão imediatamente

---

## 4. Script de Execução Automática (Pending)

Quando o repositório ORÁCULO for acessível, este script pode ser automatizado:

```bash
# Script: test:infraestrutura
# Executar todos os testes obrigatórios da Missão 02

set -e

echo "=== MISSÃO 02: Testes de Integração ==="
echo ""

# Teste 1: Conexão Turso
echo ">>> Testando conexão com Turso..."
npm run test:int:turso || { echo "❌ Falha no Teste 1"; exit 1; }
echo "✅ Teste 1 passou"
echo ""

# Teste 2: Criação de Livro
echo ">>> Testando criação de livro..."
npm run test:int:create-book || { echo "❌ Falha no Teste 2"; exit 1; }
echo "✅ Teste 2 passou"
echo ""

# ... (continuar para todos os testes)

echo ""
echo "=== Todos os testes da Missão 02 passaram! ==="
```

---

## 5. Critério de Conclusão da Missão 02

A Missão 02 só estará concluída quando **todos os 10 testes obrigatórios passarem** e o seguinte critério for atendido:

```
[ ] Teste 1 (Conexão Turso) passa
[ ] Teste 2 (Criação de Livro) passa
[ ] Teste 3 (Atualização Briefing) passa
[ ] Teste 4 (Salvamento Capítulo) passa
[ ] Teste 5 (Salvamento Página) passa
[ ] Teste 6 (Recuperação Página) passa
[ ] Teste 6 (Recuperação após Reinicialização) passa (80%+ dados recuperados)
[ ] Teste 7 (Atualização Aprovação) passa
[ ] Teste 8 (Falha de Provedor IA) passa
[ ] Teste 9 (Recuperação após Falha) passa

Critério Final: Persistência fundamental comprovada em ambiente autorizado.
```

**Somente após atender a todos os critérios acima é que a Missão 02 será considerada concluída e pode-se avançar para a Missão 03.**

---

## Evidências Coletadas

### O Que Fui Capaz de Validar

- ✅ **Estrutura de testes** definida conforme a missão 01
- ✅ **Padrão de 10 testes** cobrindo Turso, IA, persistência, recovery
- ✅ **Critérios claros** de passagem e falha para cada teste
- ✅ **Matriz de execução** com prioridades e dependências
- ✅ **Critério de conclusão** definido: "persistência fundamental comprovada"

### O Que Referenciei (via Padrão do Projeto Vizinheiro `b3-opções-pro`)

- `npm test` / `vitest run` — suíte de testes existente (27 testes numéricos)
- `Mock dados` — uso de `isDemonstrative: true` para testes sem backend
- `DataStateView` — estados de loading/error/empty nos testes
- `SyncStatusBar` — indicador de sincronia nos testes de offline/online
- `DemoDataBanner` — marcação quando testes usam dados demonstração

### Lacunas Identificadas (Não Possíveis de Validar sem o Repositório ORÁCULO)

- ❌ **Execução real dos 10 testes** contra o ORÁCULO — sem acesso ao repo
- ❌ **Testes de integração Turso** — credenciais e schema não disponíveis
- ❌ **Testes de IA** — chaves API e provedores não configurados
- ❌ **Testes de recovery** — fluxo offline ↔ online não verificado
- ❌ **Testes de aprovação** — fluxo de status `draft → approved` não inspecionado

### Próximos Passos

1. **Acesso ao repositório `D:\projetos\oraculo`** — essencial para executar os testes
2. **Configurar credenciais** (`GEMINI_API_KEY`, `VITE_TURSO_DATABASE_URL`, etc.)
3. **Executar `npm test`** e validar a suíte existente (27 testes numéricos)
4. **Criar/adaptar os 10 testes da Missão 02** para o código do ORÁCULO
5. **Validar cada teste** e preencher a matriz de execução
6. **Confirmar critério de conclusão** antes de avançar para Missão 03

---