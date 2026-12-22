# 05 — Editor ORÁCULO

## 1. Visão Geral

O **Editor** é o módulo onde o usuário escreve, edita e refina o conteúdo do livro após a fase de montagem. Segundo a missão 01, o editor deve suportar escrita manual, salvamento automático, formatação e edição assistida por IA.

---

## 2. Funcionalidades Esperadas

### 2.1 Escrita e Edição Manual

**Capacidades básicas:**
- Área de texto rica (rich text editor) ou Markdown editor
- Formatação de texto (negrito, itálice, sublinhado, tachado)
- Headings (h1, h2, h3, h4)
- Listas ordenadas e não ordenadas
- Links e imagens
- Tabelas
- Código/blocks de código com realce de sintaxe

**Componentes esperados:**
- `EditorCanvas` — área principal de escrita
- `Toolbar` — barra de ferramentas de formatação
- `ShortcutPanel` — atalhos de teclado (Ctrl+B, Ctrl+I, etc.)
- `WordCountDisplay` — contagem de palavras em tempo real

### 2.2 Salvamento Automático

**Funcionalidades:**
- Salvamento automático a cada 30-60 segundos
- Indicador visual de "salvo" ou "não salvo" (similar a Google Docs)
- Recuperação automática após recarregar a página
- Versões automáticas (auto-save history)

**Componentes esperados:**
- `AutoSaveIndicator` — ícone/texto mostrando status de salvamento
- `LastSavedTimestamp` — quando foi última salvação
- `UnsavedChangesWarning` — aviso ao tentar sair com alterações não salvas

**Integração com Backend:**
- `POST /api/chapters/:id/save` — salvar capítulo (pode ser otimista no frontend)
- `GET /api/chapters/:id/auto-save-status` — status do auto-save

### 2.3 edição Assistida por IA

**Tipos de assistência:**
- **Continuar escrevendo:** IA continua o texto do ponto onde o usuário parou
- **Rewriter/Reescrever:** IA reescreve um parágrafo mantendo o significado mas mudando o estilo
- **Expansão:** IA expande um trecho curto para mais detalhes
- **Resumo:** IA gera resumo do capítulo atual
- **Correção gramatical:** IA corrige gramática e melhora fluidez manutenção do estilo

**Componentes esperados:**
- `AIActionButtons` — botões flutuantes para ações de IA
- `AIActionMenu` — menu contextual quando usuário destaca texto
- `ContinuationPanel` — painel com sugestão de continuação
- `FeedbackControls` — thumbs up/down para avaliar qualidade da IA

**Integração com Backend:**
- `POST /api/ai/continue` — continuar texto do cursor
- `POST /api/ai/rewrite` — reescrever texto selecionado
- `POST /api/ai/expand` — expandir trecho selecionado
- `POST /api/ai/summarize` — resumir capítulo atual

### 2.4 Recuperação de Conteúdo

**Cenários:**
- Usuário recarrega a página e o conteúdo deve ser recuperado
- Usuário acessa o livro em outro dispositivo e o conteúdo deve estar sincronizado
- Usuário trava o navegador acidentalmente e o conteúdo não foi perdido

**Funcionalidades:**
- Recuperação automática do estado último salvo ao montar a página
- Indicador de "recuperando..." ao carregar página pela primeira vez
- Histórico de versões para desfazer/redo

**Componentes esperados:**
- `ContentRecovery` — componente que gerencia recuperação ao mount
- `VersionHistory` — histórico de versões do capítulo
- `RestoreButton` — botão para restaurar versão anterior

**Integração com Backend:**
- `GET /api/chapters/:id/recovery` — recuperar estado atual do capítulo
- `GET /api/chapters/:id/versions` — listar versões disponíveis

### 2.5 Persistência após Recarregar

**Como funciona:**
1. Quando usuário escreve, o conteúdo é salvo no Turso via `POST /api/chapters/:id/save`
2. Simultaneamente, uma cópia é mantida em `localStorage` ou IndexedDB para recuperação instantânea
3. Ao recarregar a página, o frontend verifica:
   - Se há dados no `localStorage`/IndexedDB → recupera imediatamente
   - Sincroniza com o Turso em background para garantir consistência
4. Usuário vê o conteúdo "já lá" sem precisar esperar o fetch do backend

**Componentes esperados:**
- `UseContentRecovery` — hook personalizado para manejar recuperação
- `PersistenceManager` — lógica de salvar/localStorage/Turso sync
- `RecoveryStatus` — indica se os dados são locais ou do servidor

---

## 3. Estados do Editor

| Estado | Indicador | Descrição |
|--------|-----------|-----------|
| `idle` | Nenhum | Usuário navegando ou ajustando configurações |
| `loading` | Spinner | Conteúdo carregando do Turso/localStorage |
| `editing` | Área ativa | Usuário digitando/formatando texto |
| `auto-saving` | Ícone pulsing | Auto-save em progresso |
| `ai_generating` | Spinner + texto | IA gerando continuação ou reescrita |
| `unsaved-changes` | Sinal de warning | "Você tem alterações não salvas" |
| `sync-conflict` | Ícone de alerta | Conflito de sincronização (versão remota vs local) |

---

## 4. Integração com IA no Editor

### 4.1 Fluxo de Continuação

1. Usuário posiciona o cursor no final de um parágrafo ou capítulo
2. Clica em "Continuar com IA" ou pressiona atalho de teclado
3. Frontend coleta contexto:
   - Texto imediatamente antes do cursor (últimos 200-500 caracteres)
   - Título do capítulo
   - Gênero e tom do livro
   - Personagens relevantes ativos neste ponto
4. Envia para `POST /api/ai/continue`
5. IA retorna sugestão de texto
6. Usuário pode:
   - Aceitar (inserir automaticamente no editor)
   - Revisar (ler e aceitar/recusar partes)
   - Rejeitar (continuar escrevendo manualmente)

### 4.2 Fluxo de Reescrita

1. Usuário destaca um parágrafo ou frase
2. Clica em "Rewriter" ou atalho de teclado
3. Seleciona o tipo de transformação:
   - "Tornar mais formal"
   - "Tornar mais informal"
   - "Expandir"
   - "Contrair"
   - "Corrigir gramática"
4. IA aplica a transformação
5. Substitui o texto selecionado ou abre modo preview para aprovação

### 4.3 Configurações de IA no Editor

- Botão para selecionar qual modelo usar (Gemini, GPT-4, etc.)
- Controle de "criatividade" (temperature)
- Limite de tokens por operação
- Histórico de ações de IA para o capítulo atual

---

## 5. Componentes e Interface do Usuário

### 5.1 Layout Típico

```
+----------------------------------------------------------+
|  Toolbar (fixa topo)  |  Ícones de salvamento / IA      |
+----------------------------------------------------------+
|                                                        |
|         EditorCanvas (área principal de texto)           |
|                                                        |
+----------------------------------------------------------+
|  Status Bar: | Palavras: 245 | Salvando: ✓ | IA: ✗          |
+----------------------------------------------------------+
|  Sidebar: Personagens | Universo | Histórico | >         |
+----------------------------------------------------------+
```

### 5.2 Atalhos de Teclado Esperados

| Ação | Atalho (Windows) | Atalho (Mac) |
|------|------------------|--------------|
| Negrito | Ctrl+B | Cmd+B |
| Itálice | Ctrl+I | Cmd+I |
| Sublinhado | Ctrl+U | Cmd+U |
| Salvar | Ctrl+S | Cmd+S |
| Continuar com IA | Ctrl+Enter / Cmd+Enter | — |
| Reescrever seleção | Ctrl+R | Cmd+R |
| Undo | Ctrl+Z | Cmd+Z |
| Redo | Ctrl+Y | Cmd+Y |

---

## 6. Integração com Backend e Turso

### 6.1 Endpoints da API

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/api/chapters/:id` | GET | Obter conteúdo do capítulo |
| `/api/chapters/:id` | PUT/POST | Salvar conteúdo do capítulo |
| `/api/chapters/:id/auto-save` | POST | Salvar auto-save (otimista) |
| `/api/chapters/:id/versions` | GET | Listar histórico de versões |
| `/api/ai/continue` | POST | Gerar continuação do texto |
| `/api/ai/rewrite` | POST | Reescrever texto selecionado |

### 6.2 Modelos de Dado (Capítulo)

```typescript
interface ChapterContent {
  id: string;
  bookId: string;
  number: number;
  title: string;
  content: string; // Markdown ou HTML puro
  order: number;
  status: 'draft' | 'edited' | 'ai_generated' | 'approved';
  wordCount: number;
  charCount: number;
  lastEditedAt: Date;
  version: number; // para otimistic updates e versionamento
  aiGenerated: boolean;
  parentChapterId?: string;
}
```

---

## 7. Offline e Sincronização

### 7.1 Estratégia Offline

1. **Modo offline detectado** (perda de conexão):
   - Auto-save salva em `localStorage`/IndexedDB com marca `pendingSync: true`
   - Editor continua funcionando em modo "local apenas"
   - Mostra `OfflineIndicator` no status bar

2. **Recuperação ao reconectar**:
   - Ao restaurar conexão, frontend tenta sincronizar `localStorage` dados com Turso
   - Se houver conflitos (versão remota mais recente), mostrar aviso ao usuário
   - Última escrita ganha política padrão, ou política de "merge" se configurado

3. **Sincronização seletiva**:
   - Apenas capítulos em edição são sincronizados
   - Capítulos completos e aprovados podem ser marcados como "só leitura" no offline

### 7.2 Indicadores Visuais

- `OfflineIndicator` — barra superior indicando modo offline
- `SyncStatusBar` — similar ao do projeto b3-opções-pro, mostrando status de sincronia
- `LastSaved` — "Salvo às 14:32" ou "Não salvo desde última edição"

---

## 8. Evidências e Lacunas

### O Que Fui Capaz de Validar
- ✗ **Componentes de editor:** Não tenho acesso ao código real do ORÁCULO
- ✗ **Funcionalidades de IA no editor:** Não testadas
- ✗ **Integração Turso para editor:** Sem credenciais
- ✗ **Comportamento offline:** Não verificado

### O Que Referenciei (Projeto Vizinheiro b3-opções-pro)
- Padrão `DataStateView` para estados de loading/error/empty
- `SyncStatusBar` componente para indicar status online/offline
- `DemoDataBanner` para indicar quando dados são demonstrativos
- `useOnlineStatus` hook para monitorar conexão
- `useLocalPreferences` hook para preferências do usuário
- Pattern de `React.lazy` + `Suspense` para carregamento modular

### Padrões Observados
- Componentes de formulário com validação (provavelmente `react-hook-form`)
- Toast notifications para feedback de ação (provavelmente `react-hot-toast`)
- Spinners animados para loading states
- Glassmorphism no ThemeContext (feitos com Tailwind CSS)
- Lazy loading de rotas com `React.lazy`

### Lacunas Críticas
1. **Sem acesso ao repositório ORÁCULO:** Não posso verificar a implementação real de nenhum componente de editor.
2. **Sem fluxo de IA confirmado:** Como as ações de IA (continuar, reescrever) são implementadas é desconhecido.
3. **Possível uso de editores terceiros:** O projeto pode estar usando bibliotecas como `tinymce`, `quill` ou `monaco-editor` em vez de construir do zero.

### Riscos Identificados
1. **Perda de dados:** Se a estratégia de persistência falhar, o usuário pode perder conteúdo não salvo.
2. **Inconsistência offline/online:** Sincronização pode causar duplicatas ou perda de edições.
3. **Performance do editor:** Áreas de texto rico com muitas formatações podem ficar lentas em dispositivos móveis.
4. **Compatibilidade de navegador:** Recursos de IA e editors ricos podem variar entre navegadores.

---