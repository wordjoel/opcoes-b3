# 07 — Plano de Reengenharia ORÁCULO

## 1. Visão Geral do Plano

Este plano apresenta as etapas prioritárias para reengenharia da plataforma ORÁCULO, baseando-se nos achados da auditoria (00-06) e nas limitações encontradas (acesso restrito ao repositório, credenciais não disponíveis). O plano está estruturado para ser executado fases, começando pelo que pode ser verificado imediatamente e avançando para correções mais profundas.

---

## 2. Fase 1: Preparação e Acesso (Semana 1)

### 1.1 Objetivos
- Garantir acesso ao repositório do ORÁCULO (Git ou caminho local `D:\projetos\oraculo`)
- Recuperar/validar credenciais de Turso e provedores de IA
- Confirmar estado do deploy em Vercel (`oraculo-iota.vercel.app` ou `oraculo-app-alpha.vercel.app`)

### 1.2 Tarefas
- [ ] Contatar responsável pelo repositório ou restaurar acesso ao `D:\projetos\oraculo`
- [ ] Verificar/se `.env` files estão disponíveis com variáveis:
  - `VITE_TURSO_DATABASE_URL`
  - `VITE_TURSO_AUTH_TOKEN`
  - `GEMINI_API_KEY` (ou outro provedor)
  - `VITE_API_BASE_URL`
- [ ] Clonar/fazer fork do repositório ORÁCULO
- [ ] Confirmar versão do Node.js, npm/pnpm e dependências
- [ ] Rodar `npm install` e `npm run build` para confirmar que o projeto compila

### 1.3 Entregáveis da Fase 1
- Repositório ORÁCULO acessível e clonado
- Credenciais validadas e .env configurado localmente
- Build bem-sucedido sem erros críticos
- Lista de verificação do que existe vs. o que está faltando

---

## 3. Fase 2: Auditoria Direta (Semana 2)

### 2.1 Objetivos
- Inspecionar cada arquivo, componente e endpoint do sistema
- Validar cada funcionalidade listada na missão 01
- Identificar exatas diferenças entre o esperado e o implementado

### 2.2 Tarefas
- [ ] Percorrer todo o `src/` e documentar cada pasta/arquivo
- [ ] Verificar rotas definidas em `App.tsx`/`main.tsx` e comparar com `/editor`, `/book-builder`, `/publish`, `/swarm`, `/childrens-book-creator`, `/ebook-creator`, `/pdf-editor`
- [ ] Inspecionar schema Prisma em `prisma/schema.prisma`
- [ ] Testar conectividade Turso: `npx turso connection` ou equivalente
- [ ] Listar todos os endpoints API (arquivos em `src/services/`)
- [ ] Verificar tipos TypeScript em `src/types/`
- [ ] Rodar `npm test` e documentar cobertura e falhas
- [ ] Inspecionar comportamentos de AuthProvider e sessão

### 2.3 Entregáveis da Fase 2
- `docs/auditoria/01-arquitetura-atual.md` preenchido com evidências reais
- `docs/auditoria/02-apis-e-modelos.md` com endpoints e modelos reais
- `docs/auditoria/03-turso-e-persistencia.md` com schema e conexão validados
- `docs/auditoria/04-montador-de-livros.md` com fluxos reais documentados
- `docs/auditoria/05-editor.md` com componentes e funcionalidades reais
- Matriz de status atualizada (o que funciona/funciona parcialmente/não funciona)

---

## 4. Fase 3: Correções Críticas (Semana 3-4)

### 3.1 Objetivos
- Corrigir falhas identificadas que bloqueiam uso básico
- Resolver problema "Falha no Turso"
- Corrigir comportamentos de AuthProvider se houver risco de segurança
- Garantir que criar livro, salvar briefing e funcionalidades básicas funcionem

### 3.2 Tarefas e Correções Esperadas

#### 3.2.1 Corrigir Conexão Turso
**Problema:** Erro ao conectar/buscar dados no banco.
**Solução:**
```bash
# Verificar credenciais
cat .env | grep TURSO

# Testar conexão
npx turso databases list

# Se schema desatualizado, redefinir
prisma migrate reset --force

# Aplicar migrações
prisma deploy
```

**Arquivos potentially afetados:**
- `.env` — atualizar variáveis de ambiente
- `prisma/schema.prisma` — ajustar schema se houver drift
- `src/services/tursoService.ts` — corrigir chamadas API
- `src/apiClient.ts` — garantir que auth token seja enviado corretamente

#### 3.2.2 Corrigir AuthProvider Bypass
**Problema:** Behavior de bypass pode permitir acesso não autorizado.
**Solução:**
- Revisar todo o código do AuthProvider
- Garantir que todo endpoint protegido verifique `authSession` ou token Bearer
- Adicionar redirecionamento para login quando token expirar/inválido
- Remover qualquer lógica que permita acesso sem autenticação

**Arquivos potentially afetados:**
- `src/contexts/AuthProvider.tsx` — (ou nome real do contexto de auth)
- `src/services/apiClient.ts` — interceptador de auth
- Rotas de login (`/api/auth/login`, etc.)

#### 3.2.3 Garantir Criação de Livro e Briefing
**Problema:** Endpoints pode não existir ou funcionar.
**Solução:**
- Verificar se `POST /api/books` existe e está funcional
- Verificar se `POST /api/briefing` existe e está funcional
- Testar fluxo completo: criar livro → preencher briefing → salvar
- Adicionar endpoints se estiverem faltando

**Arquivos potentially afetados:**
- `src/services/apiClient.ts` — garantir base URL correta
- `src/services/bookService.ts` — novo arquivo se não existir
- `src/services/briefingService.ts` — novo arquivo se não existir
- `prisma/schema.prisma` — garantir modelos Book e Briefing

#### 3.2.4 Corrigir Falhas de Geração de IA (Preview)
**Problema:** IA pode falhar ou dar respostas inesperadas.
**Solução:**
- Implementar fallback entre provedores (Gemini → OpenAI → Anthropic)
- Adicionar tratamento de erro user-friendly
- Mostrar estimativa de tokens/custos antes de gerar
- Implementar rate limiting no frontend
- Adicionar botão "Retry" (tentar novamente) para falhas

**Arquivos potentially afetados:**
- `src/services/aiService.ts` — novo ou ajustar
- `src/utils/prompts.ts` — estrutura de prompts para geração
- Componentes de UI para actions de IA (continuar, reescrever, etc.)

---

## 5. Fase 4: Funcionalidades Completas (Semana 5-6)

### 5.1 Objetivos
- Implementar montador de livros completo (briefing → blueprint → personagens → geração)
- Editor com escrita manual, IA assistida, salvamento automático
- Exportação em formatos (EPUB, PDF)
- Recuperação após recarregar navegador

### 5.2 Tarefas Principais

#### 5.2.1 Montador de Livros
Implementar ou completar:
- `BriefingForm` + salvamento via `POST /api/briefing`
- `BlueprintEditor` + salvamento via `POST /api/blueprint`
- `CharacterBible` + CRUD via `POST/GET /api/characters`
- `UniverseSettings` + CRUD via `POST/GET /api/universe`
- `PreviewGenerator` — IA gera primeira página/prévia
- `GenerateAllButton` — gera todas as páginas iterativamente
- `ContinueGeneration` — continua história a partir do ponto do cursor

#### 5.2.2 Editor Aprimorado
Implementar ou completar:
- `EditorCanvas` — área de escrita rica ou Markdown
- `AutoSave` — salvamento a cada 60s com indicador visual
- `AI Actions` — continuar, reescrever, expandir, resumir
- `ContentRecovery` — recuperação automática ao carregar página
- `VersionHistory` — histórico de versões para desfazer/redo
- Offline support — localStorage fallback + sincronização

#### 5.2.3 Exportação
Implementar ou completar:
- `ExportModal` — seleção de formato (EPUB, PDF, TXT)
- `ExportGenerator` — backend gera arquivo, frontend faz download
- Suporte a formatação (headings, negrito, itálice, listas, tabelas)

#### 5.2.4 Recuperação e Sincronização
- Garantir que recarregar página não perca conteúdo
- Sincronização entre dispositivos
- Histórico de versões com restaurar funcionalidade

---

## 6. Fase 5: Testes e Validação (Semana 7)

### 6.1 Objetivos
- Testar todos os fluxos críticos do início ao fim
- Validar que não há regressões (bugs novos introduzidos pelas correções)
- Testar em múltiplos navegadores (Chrome, Firefox, Safari)
- Testar modo offline e recuperação

### 6.2 Testes Críticos
- [ ] Criar livro do zero até exportar
- [ ] Salvar briefing e retornar depois
- [ ] Montar blueprint e ver na tela
- [ ] Gerar capítulo único via IA
- [ ] Gerar todas as páginas (testar com 1, 3, 5 capítulos)
- [ ] Editar capítulo existente
- [ ] Aprovar/rejeitar capítulo gerado
- [ ] Recarregar navegador e verificar recuperação
- [ ] Trabalhar offline e depois sincronizar
- [ ] Exportar em EPUB e verificar estrutura básica
- [ ] Exportar em PDF e verificar layout
- [ ] Testar em mobile (responsividade do editor)

### 6.3 Métricas de Sucesso
- 100% dos fluxos críticos passando
- Tempo de build < 2 minutos
- Tempo de primeira paint < 2s
- Zero erros de console críticos (red)
- Tempo de geração de capítulo único < 10 segundos
- Taxa de sucesso de recuperação após recarregar > 95%

---

## 7. Fase 6: Monitoramento e Manutenção (Semana 8 em diante)

### 7.1 Objetivos
- Estabelecer rotinas de manutenção contínua
- Monitorar custos de IA e performance
- Coletar feedback de usuários para melhorias
- Manter dependências atualizadas

### 7.2 Rotinas Recorrentes
- [ ] **Semanal:** Rodar `npm audit` e atualizar dependências com vulnerabilidades críticas
- [ ] **Semanal:** Verificar logs de erros do production (Sentry ou similar)
- [ ] **Semanal:** Monitorar uso de tokens da IA (se houver analytics)
- [ ] **Quincenal:** Testar fluxos críticos manually (pelo menos 1 vez a cada 2 semanas)
- [ ] **Mensal:** Revisar schema do Prisma e executar migrações se necessário
- [ ] **Mensal:** Revisar custos de IA e ajustar limites se houver necessidade
- [ ] **Trimestral:** Nova rodada de auditoria (repetir missão 01) para verificar se novos gaps surgiram

### 7.3 Documentação Manter Atualizada
- Todos os arquivos `docs/auditoria/00-07.md` devem ser atualizados sempre que:
  - Um novo endpoint for adicionado ou modificado
  - Um novo modelo Prisma for criado
  - Uma funcionalidade for adicionada ou removida
  - Credenciais forem rotacionadas ou atualizadas
  - O schema do banco for modificado

### 7.4 Riscos de Longo Prazo e Contingências

| Risco | Probabilidade | Impacto | Contingência |
|-------|--------------|---------|--------------|
| Esquecimento de atualizar docs | Média | Média | Criar checklist de "docs ou não mudar" no PR template |
| Rotacionar credenciais sem avisar equipe | Alta | Alta | Usar `privacy_upsert` no OpenViking para salvar referências, não valores |
| Nova versão de framework breaking changes | Média | Alta | Manter `package-lock.json` bloqueado e testar em `staging` antes de prod |
| Usuário exceder quota de IA e gerar custos altos | Média | Alta | Implementar limites rígidos + alertas + opção desligar IA |
| Mudança de provedor de Turso para outro banco | Baixa | Alta | Documentar abstração de dados para facilitar migração futura |

---