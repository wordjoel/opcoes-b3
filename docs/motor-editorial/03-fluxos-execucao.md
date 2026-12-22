# 03 — Fluxos de Execução do Motor Editorial

## 1. Visão Geral dos Fluxos

Esta seção dokumenta os fluxos de execução completos do Motor Editorial do ORÁCULO, desde o início até a conclusão. Cada fluxo é desenhado para ser **independente da interface** (disponível tanto no Editor quanto no Montador de Livros) e **recuperável** (pode ser pausado e retomado).

## 2. Fluxo Completo: Criação de Obra do Zero

### 2.1 Diagrama de Fluxo

```
+--------------------+     +--------------------+     +--------------------+
|  1. Iniciar Obra   | --> |  2. Preencher     | --> |  3. Validar Briefing|
+--------------------+     +--------------------+     +--------------------+
           |                           |                  |
           v                           v                  v
+--------------------+     +--------------------+     +--------------------+
|  4. Gerar Blueprint| --> |  5. Validar BP   | --> |  6. Salvar BP     |
+--------------------+     +--------------------+     +--------------------+
           |                           |                  |
           v                           v                  v
+--------------------+     +--------------------+     +--------------------+
| 7. Planejar Capítulos| --> | 8. Validar PL   | --> | 9. Salvar PL     |
+--------------------+     +--------------------+     +--------------------+
           |                           |                  |
           v                           v                  v
+--------------------+     +--------------------+     +--------------------+
| 10. Gerar Capítulo | --> | 11. Validar GC  | --> | 12. Salvar CG    |
+--------------------+     +--------------------+     +--------------------+
           |                           |                  |
           v                           v                  v
+--------------------+     +--------------------+     +--------------------+
| 13. Revisar CR     | --> | 14. Aprovar/Rec  | --> | 15. Atualizar Prod|
+--------------------+     +--------------------+     +--------------------+
           |                           |                  |
           v                           v                  v
+--------------------+     +--------------------+     +--------------------+
| 16. Próximo Capítulo| --> | 17. Verificar Fim| --> | 18. Concluir/Continu|
+--------------------+     +--------------------+     +--------------------+
```

### 2. Passo a Passo Detalhado

#### Etapa 1: Iniciar Obra
- Usuário acessa `/book-builder` ou `/editor` com opção "Novo Projeto"
- Sistema gera `briefingId` temporário
- Interface exibe `BriefingForm` vazia
- **Estado**: `rascunho`

#### Etapa 2: Preencher Briefing
- Usuário preenche todos os campos obrigatórios do briefing
- Validação em tempo real no frontend
- Botão "Salvar rascunho" disponível a cada alteração
- **Ao clicar em "Concluir Briefing"**:`
  - `POST /api/briefing` → salvar com `status: 'concluido'`
  - Atualizar estado para `briefing_concluido`
  - Habilitar próximo passo

#### Etapa 3: Validar Briefing
- Sistema verifica se todos os campos preenchidos são consistentes
- IA faz diagnóstico inicial (Etapa 2 do fluxo editorial)
- Retorna `DiagnosticoEditorial` com lacunas identificadas
- Usuário corrige falhas ou confirma como está
- **Se aprovado**: avançar para geração do blueprint
- **Se com lacunas**: exibir problemas e permitir continuação opcional

#### Etapa 4: Gerar Blueprint
- Sistema monta prompt estruturado com os dados do briefing
- IA gera:
  - Conceito central
  - Tese da obra (se aplicável)
  - Sinopse
  - Estrutura geral
  - Índice detalhado (capítulos com títulos, objetivos, estimativas de palavras)
  - Blueprint completo em estrutura hierárquica
- Blueprint salvo via `POST /api/blueprint`
- **Estado**: `blueprint_concluido`
- Habilita planejamento de capítulos

#### Etapa 5: Validar Blueprint
- Verificar se o índice está completo (todos os capítulos planejados)
- Verificar consistência (objetivos se conectam, transições fazem sentido)
- Usuário revisa e aprova ou edita o blueprint
- **Ao confirmar**: avançar para planejamento de capítulos

#### Etapa 6: Salvar Blueprint
- `POST /api/blueprint` com dados atuais
- Retorna `BlueprintData` com `versao: 1`
- **Estado**: `blueprint_concluido` (permanece enquanto não houver edições)

#### Etapa 7: Planejar Capítulos
- Interface mostra índice gerado no blueprint
- Usuário pode editar planejamento de cada capítulo
- Para cada capítulo, preencher:
  - Objetivo detalhado
  - Conteúdo obrigatório (elementos que MUST estar presente)
  - Referências
  - Argumentos / acontecimentos-chave
  - Conexão com capítulo anterior
  - Transição para próximo capítulo
- Salvar cada `PlanejamentoCapitulo` via `POST /api/planejamento/:numero`
- **Ao completar todos os capítulos**: avançar para geração

#### Etapa 8: Validar Planejamento
- Verificar se todos os capítulos têm planejamento preenchido
- Verificar conectividade (conexão anterior + transição próximo formam uma rede coerente)
- Identificar quais capítulos estão prontos para geração
- **Se tudo ok**: habilitar botão "Gerar Livro Completo"

#### Etapa 9: Salvar Planejamento
- `POST /api/planejamento` para cada capítulo
- Retorna confirmação de salvamento
- **Estado**: planejamento salvo, pronto para geração

#### Etapa 10: Gerar Capítulo
- Usuário pode clicar em "Gerar capítulo" individualmente
- Ou clicar em "Gerar todas páginas" para processar todos os capítulos em sequência
- Sistema monta prompt estruturado:
  - briefing dados
  - blueprint dados
  - planejamento do capítulo
  - contexto anterior (conteúdo do capítulo anterior, se houver)
- IA gera conteúdo via `gemini-1.5-flash` (ou fallback)
- **Salvar imediatamente** no Turso via `POST /api/geracao/gerar-capitulo`
- Retornar `ConteudoGerado` com:
  - `palavras: number`
  - `fidelidadeAoBriefing: number` (0-100 avaliação automática)
  - `conectividade: 'continuada' | 'quebrada' | 'nova_linha'`
- **Estado**: Se foi o último capítulo → avançar; senão → continuar para próximo

#### Etapa 11: Validar Geração
- Verificar se conteúdo foi salvo corretamente
- Verificar `fidelidadeAoBriefing` acima de threshold mínimo (ex: 70%)
- Verificar conectividade com capítulo anterior
- Se houver problemas, marcar para revisão ou regeneração

#### Etapa 12: Salvar Geração
- `POST /api/geracao/gerar-capitulo` confirma salvação
- Atualizar `ProgressoProducao` no Turso
- **Estado**: Se último capítulo → Etapa 13; senão → Etapa 10 para próximo capítulo

#### Etapa 13: Revisar Conteúdo (Critério)
- Interface exibe capítulo gerado em modo de leitura
- Botões de ação:
  - "Aprovar" → marcar como aprovado, avançar
  - "Solicitar Revisão" → apontar problemas (se a IA oferecer análise) ou permitir ao usuário digitar problemas
  - "Regerar" → gerar nova versão do capítulo

#### Etapa 14: Aprovar/Receber
- **Se Aprovar**:
  - `POST /api/revisao/aprovar` com `RegistroAprovacao`
  - Atualizar status do capítulo para `aprovado`
  - Atualizar `ProgressoProducao`
  - Se foi o último capítulo não aprovado → verificar se todos estão aprovados
  - **Se todos aprovados**: avançar para Etapa 18 (Concluir)
  - **Se ainda há capítulos pendentes**: avançar para Etapa 10 para próximo capítulo

- **Se Rejeitar/Request Revisão**:
  - Identificar problemas (lista de `ProblemaRevisao`)
  - Either:
    a) Usuário digita problemas manualmente
    b) IA analisa e sugere problemas (se `tipo: 'automatico'`)
  - Solicitar nova geração do capítulo
  - Manter capítulo anterior como referência de contexto
  - **Estado**: `parcialmente_gerado` ou permanecer em `aguardando_revisao`

#### Etapa 15: Atualizar Produção
- Atualizar registro de produção no Turso
- Recalcular `ProgressoProducao`:
  ```
  percentual = (capitulos_aprovados / capitulos_estimados) * 100
  ```
- Exibir progresso ao usuário (ex: "70% concluído - 7 de 10 capítulos aprovados")

#### Etapa 15: Próximo Capítulo (ou Concluir)
- Se há mais capítulos não gerados/approved:
  - Avançar para Etapa 10 para o próximo capítulo não processado
- Se todos os capítulos foram gerados e aprovados:
  - **Etapa 17: Verificar Fim**
    - Confirmar que `capitulosConcluidos` == `capitulosEstimados` do briefing
    - Verificar se há páginas/blocos de conteúdo suficientes
    - Se sim → Etapa 18 (Concluir)
    - Se não → Identificar quais faltam e retornar para Etapa 10

#### Etapa 17: Verificar Fim
- Query no Turso: contar capítulos com `status: 'aprovado'` e conteúdo gerado
- Comparar com `capitulosEstimados` do briefing
- Se faltarem capítulos → listar quais e permitir geração sobrando
- Se todos completos → avançar

#### Etapa 18: Concluir Obra
- Todos os capítulos gerados, aprovados e salvos no Turso
- Atualizar estado para `concluido`
- Habilitar funcionalidades de:
  - Gerar manuscrito (formatação EPUB/PDF)
  - Exportar livro
  - Reiniciar para novo projeto
  - Manter como rascunho para edição futura

---

## 3. Fluxo de Geração Incremental

### Cenários de Uso

1. **Gerar Próximo Capítulo (não iniciado)**
   - Usuário clica em "Gerar próximo capítulo"
   - Sistema verifica último capítulo gerado/approved
   - Se nenhum capítulo foi gerado, iniciar do Capítulo 1
   - Se último capítulo foi aprovado, iniciar do próximo número
   - Manter contexto do último capítulo como referência

2. **Retomar Geração Interrompida**
   - Usuário fechou o navegador durante a geração
   - Sistema verifica estado salvo no Turso (último checkpoint)
   - Recupera `ConteudoGerado` mais recente
   - Retoma da seguinte etapa (próximo capítulo ou próxima página do capítulo atual)
   - Exibir aviso: "Geração foi interrompida. Retomando do capítulo X..."

3. **Regenerar Conteúdo Selecionado**
   - Usuário seleciona um capítulo específico na lista
   - Clica em "Regenerar"
   - Sistema pergunta: "Deseja substituir o conteúdo existente deste capítulo?"
   - Se "Sim": 
     - Manter histórico de versões (`historicoGeracoes`)
     - Gerar nova versão do capítulo
     - Se capítulo já estava `aprovado`, desmarcar aprovação (exibir aviso: "Este capítulo será regerado. A aprovação será removida.")
   - Se "Não": Cancelar operação

4. **Gerar Próxima Página (dentro do capítulo atual)**
   - Identificar última página/bloco gerado no capítulo corrente
   - Gerar conteúdo subsequente
   - Manter conexão com o restante do capítulo
   - Salvar imediatamente no Turso

5. **Gerar Todas as Páginas (modo lote)**
   - Processar todos os capítulos pendentes em sequência
   - Mostrar progresso em tempo real
   - Salvar cada segmento concluído imediatamente
   - Permitir interrupção e retomada a qualquer momento

### Evitar Duplicação de Páginas

- Cada segmento gerado possui `geracaoId: uuid` único
- `historicoGeracoes: Array<{versao number, data Date, observacoes string}>`
- Regra: Nunca sobrescrever `geracaoId` existente sem operação explícita de "regenerar"
- Ao regenerar: inserir nova entrada em `historicoGeracoes` antes de substituir

---

## 4. Fluxo de Recuperação após Falha

### Cenário: Falha Durante Geração de Capítulo

1. **Detectar falha** — exceção lançada, timeout da IA, erro de salvamento no Turso
2. **Capturar contexto** — último capítulo/página gerado, parâmetros usados
3. **Salvar estado de falha** — registrar em `AIGenerationLog`:
   - `status: 'falha'`
   - `erroCodigo: 'IA_TIMEOUT' | 'DB_CONNECTION' | 'VALIDATION'`
   - `conteudoParcial: string | null` (se houver conteúdo parcial gerado)
   - `capituloId: string`
   - `timestamp: Date`
4. **Notificar usuário** — toast: "Falha ao gerar capítulo X. Dados parciais salvos. Deseja retomar?"
5. **Três opções ao usuário**:
   - **Retomar**: Continuar da falha (sistema recupera último estado salvo)
   - **Regenerar**: Gerar novamente do início do capítulo
   - **Pular**: Pular este capítulo e seguir para o próximo (marcar como "pendente manuel")

### Cenário: Perda de Conexão (Offline)

1. **Detectar perda** — `useOnlineStatus` dispara evento `offline`
2. **Salvar localmente** — todas as operações salvas em `localStorage`/`IndexedDB` com marca `pendingSync: true`
3. **Manter UI funcional** — editor continua aceitando edições, marquando como `rascunho` local
4. **Ao restaurar conexão** — `useEffect` detecta reconexão e:
   - Sincroniza dados locais com Turso
   - Aplica quaisquer alterações pendentes
   - Atualiza `ProgressoProducao`
   - Exibe toast: "Sincronização concluída. X alterações foram aplicadas."

### Cenário: Falha de Provedor de IA

1. **Detectar falha** — erro na resposta da Gemini API (403, 429, 500, etc.)
2. **Ativar fallback** — se configurado, tentar provedor alternativo (OpenAI, Anthropic)
3. **Se fallback falhar também**:
   - Marcar capítulo como `falha_recuperavel`
   - Exibir mensagem: "Serviço de IA temporariamente indisponível. O capítulo será marcado para geração posterior."
   - Manter conteúdo digitado/manualmente pelo usuário, se houver
   - Salvar estado para retomada quando o provedor voltar ao ar

---

## 5. Diagramas de Estados

### Diagrama de Estados de Produção (Estado da Obra)

```mermaid
stateDiagram-v2
    [*] --> rascunho : Nova obra
    rascunho --> briefing_concluido : Briefing salvo & validado
    briefing_concluido --> blueprint_concluido : Blueprint gerado & validado
    blueprint_concluido --> em_generacao : "Botão Gerar Livro"
    em_generacao --> parcialmente_gerado : "Capítulo gerado e salvo"
    parcialmente_gerado --> aguardando_revisao : "Próximo capítulo pendente"
    aguardando_revisao --> parcialmente_aprovado : "Aprovar capítulo"
    parcialmente_aprovado --> concluido : "Todos capítulos aprovados"
    parcialmente_aprovado --> em_generacao : "Regenerar capítulo"
    em_generacao --> falha_recuperavel : "Falha detectada"
    falha_recuperavel --> em_generacao : "Retomar geração"
    falha_recuperavel --> rascunho : "Desistir e recomeçar"
    concluido --> [*] : Obra finalizada
    
    note right of falha_recuperavel : Estados de erro que podem ser resolvidos
    note right of concluido : Estado final - obra pronta para exportar
```

### Diagrama de Estados do Capítulo Individual

```mermaid
stateDiagram-v2
    [*] --> rascunho : Nova criação
    rascunho --> em_generacao : "Iniciar geração"
    em_generacao --> aprovado : "Aprovar após revisão"
    em_generacao --> revisar : "Solicitar revisão"
    em_generacao --> falha_recuperavel : "Erro na geração"
    falha_recuperavel --> em_generacao : "Retomar"
    falha_recuperavel --> rascunho : "Desistir capítulo"
    aprovado --> revisar : "Novo pedido de revisão"
    aprovado --> excluido : "Remover capítulo"
    
    note right of em_generacao : Geração em andamento - pode ser monitorada
    note right of aprovado : Capítulo bloqueado - não pode ser sobrescrito sem autorização
```