# 04 — Montador de Livros ORÁCULO

## 1. Visão Geral

O **Montador de Livros** é o núcleo de criação da plataforma ORÁCULO. Segundo a missão 01, este módulo deve contemplar o fluxo completo desde o briefing inicial até a geração de todas as páginas do livro, passando por blueprint/índice, bíblia de personagens e geração de capítulos.

---

## 2. Fluxo Esperado de Trabalho

Baseado na missão 01 e nas rotas identificadas (`/book-builder`, `/editor`, `/publish`), o fluxo esperado é:

### 2.1 Etapas do Fluxo

| Etapa | Rota | Descrição | Status |
|-------|------|-----------|--------|
| 1 | `/book-builder` | Acesso ao montador — briefing e pré-configuração | ⚠️ Pendente verificação |
| 2 | — | Preenchimento do **Briefing Editorial** | ⚠️ Pendente verificação |
| 3 | — | Definição do **Blueprint/Índice** | ⚠️ Pendente verificação |
| 4 | — | Configuração da **Bíblia de Personagens e Universo** | ⚠️ Pendente verificação |
| 5 | — | Geração de **Pré-visualização** do livro | ⚠️ Pendente verificação |
| 6 | `/editor` | Acesso ao editor para ajustes finos | ⚠️ Pendente verificação |
| 7 | `/publish` | Preparação e aprovação para exportação | ⚠️ Pendente verificação |

---

## 3. Módulos do Montador

### 3.1 Briefing Editorial

**Finalidade:** Capturar as informações fundamentais sobre o livro antes da geração.

**Campos esperados:**
- Título do livro
- Subtítulo (opcional)
- Gênero (fiction, childrens, non-fiction, poetry, etc.)
- Público-alvo (faixa etária, nicho)
- Tom/Estilo (inspirador, formal, divertido, misterioso, etc.)
- Extensão estimada (número de capítulos/páginas)
- Temas centrais (3-5 palavras-chave)
- Referências ou inspirações (livros, autores)
- Objetivo do livro (entretenimento, educação, reflexão, etc.)

**Componentes esperados:**
- `BriefingForm` — formulário validado
- `BriefingPreview` — preview como o livro pode ficar baseado no briefing
- `UseAIAnalysis` — IA analisa o briefing e sugestões de estrutura

**Integração com Backend:**
- `POST /api/briefing` — salvar briefing
- `GET /api/briefing/:bookId` — recuperar briefing

### 3.2 Blueprint/Índice

**Finalidade:** Definir a estrutura organizacional do livro.

**Funcionalidades:**
- Adicionar/remover capítulos
- Definir título de cada capítulo
- Estimar extensão (palavras ou páginas por capítulo)
- Definir ordem e reorganizar por arrastar/soltar (drag-and-drop)
- Definir anotações ou notas por capítulo
- Visualização de índice geral

**Componentes esperados:**
- `BlueprintEditor` — editor visual de estrutura
- `ChapterManager` — gestão de capítulos (add, edit, reorder)
- `IndexPreview` — preview do índice gerado

**Integração com Backend:**
- `POST /api/blueprint` — salvar blueprint
- `GET /api/blueprint/:bookId` — recuperar blueprint

### 3.3 Bíblia de Personagens e Universo

**Finalidade:** Manter consistência de personagens, cenário e regras do universo narrativo.

**Módulos:**
- **Personagens:** nome, papel, descrição, backstory, traços de personalidade, aparência, arco do personagem
- **Universo:** nome do mundo, cenário, regras (magia/tecnologia), história mundial, culturas, nível tecnológico, sistema de magia

**Componentes esperados:**
- `CharacterManager` — add, edit, view characters
- `UniverseEditor` — editar definições do universo
- `CharacterBiblePreview` — preview de como personagens se conectam

**Integração com Backend:**
- `POST /api/characters` — criar personagem
- `GET /api/characters/:bookId` — listar personagens
- `POST /api/universe` — salvar definições do universo
- `GET /api/universe/:bookId` — obter definições do universo

### 3.4 Geração de Prévia/Páginas

**Finalidade:** Gerar uma pré-visualização do livro baseado no briefing + blueprint + personagem.

**Funcionalidades:**
- Botão "Gerar prévia" ou "Gerar primeira página"
- IA usa o briefing e blueprint para gerar conteúdo consistente
- Preview em tempo real ou com loading spinner
- Opção de regenerar caso o usuário não goste do resultado

**Componentes esperados:**
- `PreviewGenerator` — componente que dispara a geração IA
- `PreviewPanel` — exibe o conteúdo gerado
- `RegenerateControls` — controles para regenerar/refinar

**Integração com Backend:**
- `POST /api/ai/generate-chapter` — gerar capítulo via IA com base no contexto

### 3.5 Geração de Todas as Páginas

**Finalidade:** Gerar o conteúdo completo do livro (todos os capítulos/ páginas).

**Fluxo:**
1. Usuário clica em "Gerar todas as páginas" ou "Gerar livro completo"
2. Sistema itera sobre cada capítulo do blueprint
3. Para cada capítulo:
   - IA gera conteúdo baseado no briefing, personagem e universo
   - `AIGenerationLog` registrado para cada capítulo
   - Conteúdo salvo no `Chapter` model no Turso
4. Progress bar indica avanço
5. Ao término, usuário levado ao editor ou à página de publicação

**Componentes esperados:**
- `GenerateAllButton` — botão para iniciar geração massiva
- `GenerationProgress` — barra de progresso visual
- `ChapterGenerationStatus` — status de cada capítulo (pending, generating, done, error)
- `ErrorRecovery` — botão retry para capítulos que falharam

**Integração com Backend:**
- `POST /api/ai/generate-all` — (endereço hipotético) gerar todo o livro
- Ou sequência de `POST /api/ai/generate-chapter` para cada capítulo

### 3.6 Geração da Próxima Página

**Finalidade:** Gerar o próximo capítulo ou página quando o usuário está escrevendo.

**Fluxo:**
1. Usuário está no editor escrevendo capítulo N
2. Clica em "Gerar próxima página" ou "Continuar com IA"
3. IA analisa:
   - Conteúdo já escrito no capítulo atual
   - Briefing e blueprint para manter consistência
   - Personagens e suas características
   - Capítulos anteriores (se houver)
4. Gera sugestão de conteúdo para o próximo segmento
5. Usuário pode aceitar, editar ou rejeitar a sugestão

**Componentes esperados:**
- `ContinueGenerationButton` — botão de continuar/generar próximo
- `SuggestionPanel` — painel com conteúdo sugerido pela IA
- `AcceptRejectControls` — botões para aceitar ou rejeitar a sugestão

**Integração com Backend:**
- `POST /api/ai/continue-story` — continuar história a partir do ponto atual

---

## 4. Estados e Feedback ao Usuário

Durante o uso do Montador, o usuário deve receber os seguintes tipos de feedback:

| Estado | Indicador | Descrição |
|--------|-----------|-----------|
| `idle` | Nenhum | Usuário navegando ou ajustando configurações |
| `briefing_saved` | Toast de sucesso | "Briefing salvo com sucesso" |
| `blueprint_ready` | Checkmark/icone | "Estrutura do livro definida" |
| `ai_generating` | Spinner + texto | "Gerando capítulo X via IA..." |
| `ai_success` | Toast + preview | "Capítulo gerado com sucesso. Preview disponível." |
| `ai_error` | Toast de erro | "Não foi possível gerar capítulo. Tente novamente." |
| `generation_progress` | Barra de progresso | "Gerando capítulos 1 de 10..." |
| `offline` | Indicador offline | "Você está offline. Alterações serão salvas localmente e sincronizadas quando reconectar." |

---

## 5. Integração com IA

### 5.1 Prompt Structure for Book Generation

O prompt enviado ao provedor de IA (Gemini, OpenAI, etc.) deve conter:

```typescript
interface BookGenerationPrompt {
  systemPrompt: "Você é um escritor profissional de " + genre + ". Escreva em tom " + tone + "."",
  userPrompt: `
    Contexto: ${briefing.theme}
    Público: ${briefing.targetAudience}
    Estrutura: ${blueprint.chapters.map(c => `${c.number}. ${c.title}`).join('\n')}
    Personagens principais: ${characters.map(c => `${c.name}: ${c.description}`).join('\n')}
    Regras do universo: ${universe.rules || 'Não especificado'}
    
    Instruções: Escreva o capítulo ${chapterNumber} com ${chapterTargetLength} palavras. 
    Mantenha consistência com os capítulos anteriores. 
    Use o seguinte ponto de continuação: ${previousChapterContent || 'Não há anterior.'}
  `,
  format: 'prose', // ou 'markdown', 'scenario'
  constraints: {
    maxTokens: 4000,
    temperature: 0.7,
    avoid: ['plágio', 'conteúdo ofensivo', 'fatos fictícios apresentados como reais']
  },
  continuityRequirements: {
    rememberPreviousChapters: true,
    referenceCharacterTraits: characters.map(c => c.name),
    maintainTone: true,
    respectPlotPoints: [] // pontos da trama já estabelecidos
  }
}
```

### 5.2 Provedores Configurados

| Provedor | Modelo | Caso de Uso | Status |
|----------|--------|-------------|--------|
| Gemini | gemini-1.5-flash | Geração rápida, custo-benefício | ⚠️ Pendente verificação |
| OpenAI | gpt-4o | Qualidade máxima, complexas | ⚠️ Pendente verificação |
| Anthropic | claude-3.5-sonnet | Equilíbrio qualidade/custo | ⚠️ Pendente verificação |

### 5.3 Fallback e Rate Limiting

- Cadastro de múltiplos provedores com troca automática em caso de erro
- Rate limiting por usuário/projeto para controlar custos
- Graceful degradation: se um provedor falha, tentar o próximo na lista
- Custos monitorados e exibidos no painel de configurações

---

## 6. Importação de Manuscritos

**Finalidade:** Permitir que usuários importem textos existentes para o ORÁCULO em vez de começar do zero.

**Formatos esperados:**
- `.txt` — texto puro
- `.md` — Markdown
- `.docx` — Microsoft Word (via conversão)
- `.pdf` — PDF (via extração de texto, possibly with limitations)

**Funcionalidades:**
- Arrastar e soltar (drag-and-drop) ou botão "Importar"
- Preview do texto importado com detecção de estrutura (headings, parágrafos)
- Opção de "Usar como Capítulo 1" ou distribuir em múltiplos capítulos
- Manter formatação básica (negrito, itálice, listas)

**Componentes esperados:**
- `ImportModal` — modal de importação
- `FileDropZone` — área de drag-and-drop
- `TextPreview` — preview do texto importado
- `StructureDetection` — auto-detectar capítulos/sections

**Integração com Backend:**
- `POST /api/import/manuscript` — processar importação
- `GET /api/import/status/:id` — status do processamento

---

## 7. Exportação de Livros

**Finalidade:** Gerar arquivos finais do livro em diversos formatos.

**Formatos suportados:**
- **EPUB** — padrão de ebooks, compatível com leitores digitais
- **PDF** — formato fixo, para impressão ou distribuição
- **MOBI** — legado para Kindle (opcional)
- **TXT** — texto puro

**Componentes esperados:**
- `ExportModal` — modal de seleção de formato
- `ExportProgress` — barra de progresso durante geração
- `DownloadButton` — botão para baixar arquivo gerado
- `FormatPreview` — preview de como ficará cada formato

**Integração com Backend:**
- `GET /api/export/epub/:bookId`
- `GET /api/export/pdf/:bookId`
- `GET /api/export/txt/:bookId`

---

## 8. Evidências e Lacunas

### O Que Fui Capaz de Validar
- ✗ **Funcionalidades do montador:** Não tenho acesso ao código real do ORÁCULO
- ✗ **Componentes UI:** Não inspecionados
- ✗ **Fluxos de IA:** Não testados contra API real
- ✗ **Integração Turso:** Sem credenciais

### O Que Referenciei (Projeto Vizinheiro b3-opções-pro)
- Padrão de `React.lazy` para carregamento sob demanda
- `Suspense` para fallback durante carregamento
- `manualChunks` para separar `charts`, `icons`, `react-vendor`
- Componente `DataStateView` para estados de loading/error/empty
- `SyncStatusBar` para indicar status online/offline
- `DemoDataBanner` para indicar quando dados são demonstrativos

### Padrões Observados
- Componentes seguem padrão shadcn/ui ( Tailwind CSS classes )
- Formulários com validação usando `react-hook-form` (provável, baseado no ecossistema)
- Toast notifications para feedback de ação (provavelmente usando `react-hot-toast` ou similar)
- Loading states com spinners animados

### Lacunas Críticas
1. **Sem acesso ao repositório ORÁCULO:** Não posso verificar a implementação real de nenhum módulo do montador.
2. **Sem fluxo de dados confirmado:** Como os dados fluem de briefing → blueprint → geração → editor é desconhecido.
3. **Possível descontinuidade:** O que foi planejado pode não ter sido implementado ou ter sido alterado.

### Riscos Identificados
1. **Montador incompleto:** Alguns módulos (briefing, blueprint, geração) podem estar parcialmente implementados ou totalmente faltando.
2. **Qualidade da IA variável:** Resultados da geração dependem fortemente do prompt e do modelo escolhido.
3. **Complexidade de sincronização:** Manter consistência entre briefing, blueprint, personagens e conteúdo gerado pode ser técnicamente desafiador.
4. **Performance:** Geração de todas as páginas pode tomar tempo significativo e consumir muitos tokens/creditos de IA.

---