# 06 — Falhas e Riscos Identificados ORÁCULO

## 1. Falhas Reproduzidas (Não Possíveis Devido à Ausência do Repositório)

### 1.1 Falha Crítica: "Falha no Turso"

**Contexto:** Este erro foi anteriormente observado durante explorações do projeto ORÁCULO (memória `voting://user/default/memories/events/2026/11/25/审计P1-P10.md`).

**Sintomas:**
- Erro ao conectar/buscar dados no banco Turso/libSQL
- Possivelmente relacionado a credenciais expiradas ou endpoint errado
- Pode causar quebra de funcionalidades CRUD (Create, Read, Update, Delete) de livros e capítulos

**Causa provável (não verificada diretamente):**
- Variáveis de ambiente `VITE_TURSO_DATABASE_URL` ou `VITE_TURSO_AUTH_TOKEN` incorretas ou expiradas
- Schema do Prisma desatualizado em relação ao banco real
- RLS (Row Level Security) policies bloqueando leitura por usuário não autorizado
- Conexão com o endpoint Turso fora do ar ou com limitações de quota

**Evidência indireta:**
- Memória de 2026-11-25 menciona "rótulo `INDISPONÍVEL`, atraso de proveniência e guarda do cookie inseguro" ao iniciar desenvolvimento do PARDES (projeto relacionado)
- O projeto `b3-opções-pro` tem configuração similar de Turso com variáveis `VITE_*` no `.env.example`

**Correção recomendada (quando repo ORÁCULO for acessível):**
1. Verificar e atualizar credenciais do Turso no `.env`
2. Executar `prisma migrate reset` ou `prisma deploy` se schema mudou
3. Revisar políticas RLS no console do Turso
4. Testar conexão com `npx turso connection`
5. Verificar se o cookie de sessão está sendo guardado de forma segura (HttpOnly, SameSite)

---

### 1.2 Falhas nos Cenários de Teste Reproduzir

Não foi possível reproduzir os cenários listados na missão 01 porque o repositório `D:\projetos\oraculo` não está disponível. Entretanto, baseado na arquitetura esperada e no projeto vizinho (`b3-opções-pro`), os seguintes riscos de falha são esperados:

#### Cenário 1: Criar um novo livro
- **Risco:** Se o endpoint `POST /api/books` não estiver implementado ou exigir permissões que o usuário não tem, a criação falhará.
- **Sintoma:** Toast de erro "Não foi possível criar livro" ou silêncio absoluto (requisição silenciosa).
- **Probabilidade:** Alta (baseado em padrão de projetos faltando endpoints).

#### Cenário 2: Salvar o briefing
- **Risco:** Briefing pode não ser salvo se o schema `Briefing` não existir no Turso ou se faltar validação do lado servidor.
- **Sintoma:** Dados perdidos ao navegar para outra página, ou erro de "validation failed".
- **Probabilidade:** Média-Alta.

#### Cenário 3: Montar o blueprint
- **Risco:** Blueprint pode não ser salvo corretamente se o relacionamento Book ↔ Blueprint não estiver configurado no Prisma.
- **Sintoma:** Ao tentar visualizar o blueprint, dados vazios ou erro de "relation not found".
- **Probabilidade:** Média.

#### Cenário 4: Gerar uma página
- **Risco:** Geração via IA pode falhar se:
  - Provedor de IA não estiver configurado (chave API expirada)
  - Prompt mal estruturado
  - Rate limit excedido
  - Modelo selecionado não suporta o tipo de conteúdo solicitado
- **Sintoma:** Spinner gira infinitamente, erro "IA não disponível" ou conteúdo gerado com hallucinations.
- **Probabilidade:** Alta (qualquer integração de IA tem esses riscos).

#### Cenário 5: Gerar todas as páginas
- **Risco:** Falha em lote — se um capítulo falhar, pode travar toda a geração ou pular capítulos sem aviso.
- **Sintoma:** Progress bar travar em X%, alguns capítulos gerados, outros com erro, sem mecanismo de retry claro.
- **Probabilidade:** Alta (padrão em lotes de operações que podem falhar individualmente).

#### Cenário 6: Editar uma página
- **Risco:** Edição pode não ser salva se o optimistic update não estiver implementado corretamente ou se houver conflitos de sincronização.
- **Sintoma:** Alterações aparecem mas não persistem após recarregar, ou conflitos de versão não resolvidos.
- **Probabilidade:** Média.

#### Cenário 7: Aprovar uma página
- **Risco:** Fluxo de aprovação (`status: 'approved'`) pode não estar implementado ou pode pular etapas necessárias de revisão.
- **Sintoma:** Botão "Aprovar" não faz nada ou muda status para estado inesperado.
- **Probabilidade:** Média-Baixa.

#### Cenário 8: Recarregar o navegador
- **Risco:** Conteúdo pode ser perdido se:
  - Auto-save não estiver funcionando
  - Dados só estejam em `localStorage` e o usuário limpe o cache
  - Sincronização Turso falhe ao carregar
- **Sintoma:** Conteúdo some ou volta para versão anterior não desejada.
- **Probabilidade:** Média-Alta (sem verificação direta).

#### Cenário 9: Recuperar o projeto
- **Risco:** Recuperação pode falhar se o histórico de versões não estiver sendo persistido corretamente ou se o banco Turso estiver em estado inconsistente.
- **Sintoma:** "Nenhum dado encontrado" ao tentar recuperar projeto salvo anteriormente.
- **Probabilidade:** Média.

#### Cenário 10: Exportar o manuscrito
- **Risco:** Export pode falhar se:
  - Dados do capítulo estiverem incompletos
  - Formato solicitado (EPUB/PDF) não estiver implementado no backend
  - Geração de arquivo demore demais e timeout ocorra
- **Sintoma:** Botão "Exportar" não responde, spinner infinitamente, ou arquivo corrompido.
- **Probabilidade:** Média-Alta (recurso mais complexo de implementar).

---

## 2. Matriz de Status Detalhada

| Categoria | Funciona | Funciona Parcialmente | Não Funciona | Não Implementado | Não foi possível validar |
|-----------|----------|----------------------|--------------|------------------|------------------------|
| **Criar livro** | — | — | — | — | ⚠️ Sem acesso ao repo |
| **Salvar briefing** | — | — | — | — | ⚠️ Sem acesso ao repo |
| **Montar blueprint** | — | — | — | — | ⚠️ Sem acesso ao repo |
| **Gerar página (IA)** | — | — | — | — | ⚠️ Sem credenciais IA |
| **Gerar todas páginas** | — | — | — | — | ⚠️ Sem credenciais + sem repo |
| **Editar página** | — | — | — | — | ⚠️ Sem acesso ao repo |
| **Aprovar página** | — | — | — | — | ⚠️ Sem acesso ao repo |
| **Recarregar navegador** | — | — | — | — | ⚠️ Sem dados de teste |
| **Recuperar projeto** | — | — | — | — | ⚠️ Sem dados de teste |
| **Exportar manuscrito** | — | — | — | — | ⚠️ Sem implementação conhecida |
| **Conexão Turso** | — | — | — | — | ⚠️ Sem credenciais |
| **Autenticação** | — | — | — | — | ⚠️ Referenciado, bypass behavior desconhecido |
| **Funcionalidade Offline** | — | — | — | — | ⚠️ Padrão do projeto vizinho sugere funcionamento, mas não verificado |

---

## 3. Riscos Críticos Identificados

### 3.1 Risco 1: Infraestrutura Desconectada

**Descrição:** O que está no deploy (Vercel `oraculo-iota.vercel.app` ou `oraculo-app-alpha.vercel.app`) pode divergir significativamente do código-fonte do repositório.

**Impacto:** Auditorias baseadas em código estático podem não refletir a realidade do sistema operante. Funcionalidades documentadas podem não existir, e bugs podem estar escondidos apenas no configuracao do deploy.

**Mitigação:** Quando o repositório ficar disponível, comparar o deploy atual com o código-fonte, preferir inspeção direta do código sobre suposições baseadas em deploy.

---

### 3.2 Risco 2: AuthProvider Bypass Behavior

**Descrição:** Na memória de exploração anterior (2026-11-25), foi observado comportamento de "bypass" no AuthProvider, possivelmente permitindo acesso não autorizado ou login silencioso sem credenciais adequadas.

**Impacto:** Pode ser risco de segurança sério — usuários podem acessar recursos que não deveriam, ou o sistema pode estar aceitando tokens inválidos.

**Mitigação:**
- Revisar código do AuthProvider quando repo estiver disponível
- Testar fluxos de login/logout com credenciais inválidas
- Verificar validação de token em cada endpoint protegido
- Garantir que cookies sejam HttpOnly e Secure

---

### 3.3 Risco 3: Integração IA Instável

**Descrição:** Integrações de provedores de IA (Gemini, OpenAI, Anthropic) são intrinssecamente instáveis — rates limits, mudanças de API, tempo de resposta variável, custos imprevisíveis.

**Impacto:** Funcionalidades "Gerar página" e "Continuar escrita" podem funcionar um dia e falhar no outro, causando frustração do usuário e quebra de fluxo de trabalho.

**Mitigação:**
- Implementar fallback automático entre provedores
- Mostrar estimativa de custos antes de gerar
- Limites claros (máximo de tokens por mês por usuário)
- Tratamento de erros gracefully (não quebrar UI se IA falhar)
- Cache de respostas para conteúdo repetido (quando apropriado)

---

### 3.4 Risco 4: Schema drift no Turso

**Descrição:** O schema do Prisma pode ter evoluído separadamente do banco de dados real Turso, causando erros de migração ou dados faltando.

**Impacto:** CRUD operations podem falhar silenciosamente, dados podem ser perdidos ou duplicados, queries podem retornar erros inesperados.

**Mitigação:**
- Manter `prisma migrate` sempre atualizados
- Testar conexão após cada mudança de schema
- Verificar `prisma studio` após migrações
- Manter backups do banco de dados

---

### 3.5 Risco 5: Sincronização Offline Falha

**Descrição:** A estratégia de offline/online pode não funcionar como esperado, causando perda de dados quando o usuário trabalha offline e as alterações não são sincronizadas de volta ao retornar online.

**Impacto:** Usuários que trabalham em dispositivos móveis ou em conexões instáveis podem perder horas de trabalho.

**Mitigação:**
- Testar fluxo offline → online completamenta
- Mostrar indicador claro de "pendendo sincronização"
- Permitir manual trigger de sync ("Sincronizar agora" button)
- Salvar localmente com `pendingSync: true` e tentar retry automático

---

### 3.6 Risco 6: Dados Sensíveis em LocalStorage

**Descrição:** Se manuscritos completos, dados de personagens e informações de usuário forem armazenados em `localStorage` sem criptografia, podem ser expostos se o dispositivo for comprometido ou se outro script malicioso tiver acesso ao mesmo origin.

**Impacto:** Vazamento de conteúdo proprietário (histórias não publicadas), dados de usuários, possíveis violações de LGPD/GDPR.

**Mitigação:**
- Criptografar dados sensíveis antes de guardar em `localStorage`
- Usar `HttpOnly` cookies para sessão em vez de armazenar tokens em localStorage
- Revisar o que realmente precisa ficar em localStorage vs ser buscado do backend
- Auditorar periodicamente o que está sendo guardado localmente

---

### 3.7 Risco 7: Custos de IA sem Controle

**Descrição:** Se o projeto permitir usuários gerarem conteúdo ilimitado via IA sem controle de custo, pode gerar cobranças inesperadas altas, tanto para os usuários quanto para o operador do sistema.

**Impacto:** Crise financeira se usuários descobrem que podem gerar muito conteúdo rapidamente, ou se houver vulnerabilidade permitindo uso ilimitado.

**Mitigação:**
- Implementar limites de tokens por usuário/mês
- Mostrar uso/custos em tempo real no UI
- Requerer cadastro de cartão ou pré-pago para funcionalidades de IA
- Alertas quando atingir 50%, 80%, 100% do limite mensal
- Opção de desabilitar IA para usuários que não querem custos

---

## 4. Recomendações de Correção Prioritizada

### Prioridade 1 (Bloqueadores — fazer primeiro)
1. **Validar acesso ao repositório ORÁCULO** em `D:\projetos\oraculo` ou fonte conhecida
2. **Verificar credenciais do Turso** e conexão ativa
3. **Testar fluxo básico**: criar livro → salvar briefing → gerar capítulo simples

### Prioridade 2 (Altos — fazer em breve)
4. **Revisar AuthProvider** e comportamento de bypass
5. **Implementar fallback de IA** entre provedores
6. **Adicionar limites de uso** de IA (tokens/mês)
7. **Testar sincronização offline/online** completamenta

### Prioridade 3 (Médios — fazer quando disponível tempo)
8. **Corrigir schema do Prisma** se houver drift do banco
9. **Implementar versionamento** de capítulos para recovery
10. **Melhorar feedbacks** ao usuário durante operações de IA (spinners, estimates, erros)

### Prioridade 4 (Baixos — melhorias contínuas)
11. **Refinar UI/UX** dos modais e fluxos
12. **Adicionar atalhos de teclado** avançados
13. **Implementar modo escuro** consistente em todos os componentes
14. **Otimizar performance** de geração e rendering de longos textos

---