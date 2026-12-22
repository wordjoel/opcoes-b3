# 01 — Fluxo Editorial ORÁCULO

## 1. Visão Geral do Pipeline

O pipeline editorial do ORÁCULO é um processo estruturado que transforma uma ideia em um livro completo, passando por estágios definidos desde o briefing inicial até a aprovação final. O pipeline deve ser **independente da interface** (disponível tanto para o Editor quanto para o Montador de Livros) e **reutilizável**.

## 2. Etapas do Pipeline

### ETAPA 1 — BRIEFING

**Finalidade:** Receber e validar as informações fundamentais sobre a obra antes da estruturação.

**Entradas Obrigatórias:**

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `titulo` | string | Título da obra |
| `autor` | string | Nome do autor |
| `genero` | string | Gênero (fiction, romance, fantasia, história, filosofia, teologia, desenvolvimento humano, biografias, manuais técnicos, ensaios) |
| `publico` | string | Público-alvo (faixa etária, nicho) |
| `tom` | string | Tom da narrativa (inspirador, formal, informal, misterioso, acadêmico, etc.) |
| `referencias` | string[] | Referências literárias ou de pesquisa |
| `premissa` | string | Premissa central da obra |
| `objetivo` | string | Objetivo da obra (entretenimento, educação, reflexão, documentação) |
| `capitulosEstimados` | number | Quantidade estimada de capítulos |
| `extensaoPretendida` | number | Extensão pretendida (número de palavras ou páginas) |
| `restricoes` | string[] | Restrições editoriais (extensão máxima, tópicos proibidos, etc.) |

**Entradas Opcionais:**

- `background` string — Contexto histórico ou biográfico
- `personagens` string[] — Personagens principais (para ficção)
- `cenario` string — Descrição do cenário (para ficção histórica/fantasia)
- `capitulosIniciais` string[] — Ideias para capítulos iniciais

**Saídas do Briefing:**

```typescript
interface BriefingData {
  id: string;                   // ID do briefing no banco
  titulo: string;
  autor: string;
  genero: string;
  publico: string;
  tom: string;
  referencias: string[];
  premissa: string;
  objetivo: string;
  capitulosEstimados: number;
  extensaoPretendida: number;   // em palavras
  restricoes: string[];
  criadoEm: Date;
  atualizadoEm: Date;
  status: 'rascunho' | 'concluido' | 'em_diagnostico';
}
```

**Componentes Esperados:**

- `BriefingForm` — formulário de coleta de informações
- `BriefingValidator` — validação de campos obrigatórios
- `BriefingPreview` — preview como o briefing será usado nas etapas seguintes
- `BriefingSave` — salvamento no Turso com `isDemonstrative: false` quando dados reais

**Integração com Backend:**

- `POST /api/briefing` — salvar briefing
- `GET /api/briefing/:id` — recuperar briefing
- `PUT /api/briefing/:id` — atualizar briefing

---

### ETAPA 2 — DIAGNÓSTICO EDITORIAL

**Finalidade:** A IA deve compreender a proposta, identificar lacunas e organizar as informações.

**Funcionalidades:**

1. **Análise de Conformidade:** Verificar se todos os campos obrigatórios do briefing foram preenchidos corretamente.

2. **Identificação de Lacunas:** 
   - Campos em branco ou insuficientemente preenchidos
   - Conflitos entre campos (ex: gênero inconsistente com a premissa)
   - Informações contraditórias

3. **Organização de Informações:**
   - Agrupar ideias-chave
   - Identificar elementos repetidos
   - Estruturar a narrativa em partes coerentes

4. **Sugestões Iniciais:**
   - Perguntas complementares para preencher gaps
   - Sugestões de gênero ou tom mais adequados
   - Identificação de ângulos inéditos

**Saída Esperada:**

```typescript
interface DiagnosticoEditorial {
  briefingId: string;
  status: 'concluido' | 'com_lacunas' | 'incompleto';
  lacunas: Array<{
    campo: string;
    descricao: string;
    sugestao?: string;
  }>;
  informacoesOrganizadas: {
    premissaResumida: string;
    angulosPrincipais: string[];
    elementosChave: string[];
  };
  sugestoes: Array<{
    tipo: 'pergunta' | 'sugestao' | 'ajuste';
    texto: string;
    prioridade: 'alta' | 'media' | 'baixa';
  }>;
}
```

**Integração com IA:**

- Enviar briefing para o provedor de IA (Gemini) com prompt de diagnóstico
- Retornar análise estruturada em JSON
- Marcar `isDemonstrative` baseado na disponibilidade do provedor

---

### ETAPA 3 — BLUEPRINT

**Finalidade:** Gerar a estrutura organizacional do livro, que deve ser editável e persistente.

**Elementos Gerados:**

| Elemento | Descrição |
|----------|-----------|
| `conceitoCentral` | O "core" da obra — o que ela é realmente sobre |
| `teseDaObra` | Tese ou argumento principal (para não-ficção) |
| `sinopse` | Resumo em 1-2 parágrafos da obra |
| `estruturaGeral` | Visão geral da organização do livro |
| `indice` | Lista detalhada de capítulos e seções |
| `capitulos` | Lista de capítulos com títulos e objetivos |
| `secoes` | Divisões dentro de cada capítulo |
| `cenas` | (Opcional) Divisões menores dentro de seções |
| `objetivoCapitulo` | Objetivo de cada capítulo |
| `progressaoNarrativa` | Como a história/conceito evolui ao longo do livro |
| `estimativaPalavras` | Contagem de palavras estimada por capítulo |

**Blueprint como Dado Editável e Persistente:**

- O blueprint deve ser salvo no Turso com versãoamento
- Cada alteração cria uma nova versão (campo `version` ou `updatedAt`)
- O autor pode editar qualquer parte do blueprint
- O blueprint serve como "verdade fonte" para a geração subsequente

**Tipo de Dado Esperado:**

```typescript
interface BlueprintData {
  id: string;
  briefingId: string;
  conceitoCentral: string;
  teseDaObra?: string;
  sinopse: string;
  estruturaGeral: string;
  indice: IndiceData;
  capitulos: CapituloBlueprint[];
  criadoEm: Date;
  atualizadoEm: Date;
  versao: number; // Para versionamento
}

interface IndiceData {
  capitulos: Array<{
    numero: number;
    titulo: string;
    subTitulo?: string;
    objetivo: string;
    secoes: string[];
    estimativaPalavras: number;
  }>;
}

interface CapituloBlueprint {
  id: string;
  numero: number;
  titulo: string;
  subtitulo?: string;
  objetivo: string;
  argumentos?: string;
  referencias?: string;
  conexaoCapituloAnterior?: string;
  transicaoParaProximo?: string;
  estimativaPalavras: number;
}
```

**Integração com Backend:**

- `POST /api/blueprint` — salvar blueprint
- `GET /api/blueprint/:id` — recuperar blueprint
- `PUT /api/blueprint/:id` — atualizar blueprint (cria nova versão)

---

### ETAPA 4 — PLANEJAMENTO DE CAPÍTULOS

**Finalidade:** Definir os detalhes de cada capítulo para guiar a geração.

**Cada capítulo deve possuir:**

| Campo | Descrição |
|-------|-----------|
| `objetivo` | O que este capítulo deve alcançar |
| `conteudoObrigatorio` | Elementos que devem estar presentes |
| `referencias` | Fontes, livros, artigos ou pesquisas a serem usadas |
| `argumentos` | Pontos de discussão ou acontecimentos-chave |
| `conexaoAnterior` | Como este capítulo se conecta ao anterior |
| `transicaoProximo` | Como conduzir o leitor ao próximo capítulo |

**Tipo de Dado por Capítulo:**

```typescript
interface PlanejamentoCapitulo {
  numero: number;
  titulo: string;
  objetivo: string;
  conteudoObrigatorio: string[];
  referencias: string[];
  argumentos: string[];
  conexaoAnterior?: string;  // Referência ao capítulo anterior
  transicaoProximo?: string; // Ponte para o próximo capítulo
  estimativaPalavras: number;
  cenas?: Array<{
    titulo: string;
    objetivo: string;
    duracaoEstimada?: number; // em palavras
  }>;
}
```

**Integração com Blueprint:**

- O planejamento deve ser consistente com o blueprint existente
- Cada capítulo do planejamento deve ter número correspondente no índice
- Conexões `conexaoAnterior` e `transicaoProximo` devem formar uma rede coerente

**Integração com Backend:**

- `POST /api/planejamento/:capituloId` — salvar planejamento de capítulo
- `GET /api/planejamento/:capituloId` — recuperar planejamento

---

### ETAPA 5 — GERAÇÃO

**Finalidade:** Produzir páginas ou blocos de conteúdo respeitando a estrutura definida.

**Considerações da Geração:**

1. **Blueprint:** Todo conteúdo gerado deve respeitar o conceito central, tese, estrutura e índice definidos no blueprint.

2. **Bíblia da Obra:** Se houver definições de personagens, universo ou regras, devem ser mantidas consistentes em todo o conteúdo gerado.

3. **Memória Acumulada:** Conteúdo gerado anteriormente deve ser considerado como contexto para gerações futuras (não reiniciar do zero a cada capítulo).

4. **Conteúdo Anterior:** O último capítulo/ página gerado deve ser fornecido como contexto.

5. **Objetivos da Seção:** Cada página/bloco deve cumprir o objetivo definido no planejamento do capítulo.

6. **Tom e Voz Narrativa:** O estilo de escrita deve manter o tom especificado no briefing de forma consistente.

7. **Extensão Solicitada:** O tamanho do conteúdo deve respeitar a extensão solicitada (palavras por capítulo/página).

8. **Modo Recuperável:** A geração deve ser dividir em tarefas recuperáveis, evitando depender de uma única chamada gigante de IA.

**Fluxo de Geração por Capítulo:**

```
1. Receber: briefing + blueprint + planejamento do capítulo + contexto (capítulo anterior + memória)
2. Montar prompt estruturado com todos os contextos
3. Chamar provedor IA (gemini-1.5-flash) com configurações de temperatura/tokens
4. Receber conteúdo em streaming ou resposta completa
5. Validar contra restrições (extensão, consistência, fidelidade ao briefing)
6. Salvar no Turso com `isDemonstrative: false`
7. Atualizar memória da obra
8. Retornar status de geração bem-sucedida
```

**ETAPA 6 — REVISÃO**

**Finalidade:** Analisar o conteúdo gerado quanto à qualidade e coerência.

**Atributos Analisados:**

1. **Coerência:** O conteúdo segue lógica interna e conectividade com o resto da obra?

2. **Repetições:** Há trechos desnecessariamente repetidos?

3. **Contradições:** Há inconsistências com o briefing, blueprint ou capítulos anteriores?

4. **Clareza:** A mensagem está clara ou há ambiguidade?

5. **Qualidade Literária:** Avaliação do estilo, fluência e engajamento da escrita.

6. **Fidelidade ao Briefing:** O conteúdo respeita o que foi solicitado no briefing inicial?

7. **Continuidade:** A transição entre capítulos/páginas é suave ou abrupta?

**Resultado da Revisão:**

```typescript
interface ResultadoRevisao {
  id: string;
  capituloId: string;
  aprovado: boolean;
  problemas: Array<{
    tipo: 'coerencia' | 'repeticao' | 'contradicao' | 'clareza' | 'literaria' | 'fidelidade';
    descricao: string;
    trechoAfectado?: string;
    sugerencia?: string;
  }>;
  observacoesGerais?: string;
  status: 'aprovado' | 'revisar' | 'rejeitar';
}
```

**Ações Pós-Revisão:**

- `Aprovar`: Conteúdo pronto para ser mantido
- `Revisar`: Solicitar ajustes com base nos problemas identificados
- `Rejeitar`: Gerar nova versão do capítulo

**Restrição Crítica:**

> Nenhum conteúdo aprovado pode ser substituído silenciosamente.

Isso significa que, se um capítulo for aprovado, qualquer nova tentativa de geração ou substituição deve:
- Manter registro do capítulo aprovado
- Solicitar autorização explícita para substituição
- Não sobrescrever dados sem confirmação do autor

---

### ETAPA 7 — APROVAÇÃO

**Finalidade:** O autor toma a decisão final sobre o conteúdo gerado.

**Estados de Produção (Controle de Produção):**

| Estado | Descrição | Ações Permitidas |
|--------|-----------|-----------------|
| `rascunho` | Estado inicial após criar briefing | Editar briefing, iniciar diagnóstico |
| `briefing_concluido` | Briefing validado e aprovado | Iniciar diagnóstico, gerar blueprint |
| `blueprint_concluido` | Blueprint estruturado e aprovado | Iniciar planejamento de capítulos |
| `aguardando_generacao` | Aguardando início da geração | Ajustar planejamento, configurar IA |
| `em_generacao` | Capítulo/página sendo gerado | Monitorar progresso, pode pausar |
| `parcialmente_gerado` | Alguns capítulos gerados, outros pendentes | Retomar geração, regenerar específicos |
| `aguardando_revisao` | Geração concluída, aguardando revisão do autor | Revisar conteúdo, aprovar ou solicitar mudanças |
| `parcialmente_aprovado` | Alguns capítulos aprovados, outros pendentes | Aprovar capítulos individuais |
| `concluido` | Obra completa, todos os capítulos aprovados | Gerar manuscrito, exportar, publicar |
| `falha_recuperavel` | Operação falhou, mas pode ser retomada | Retomar, regenerar, ajustar parâmetros |

**Progresso Baseado em Dados Reais do Banco:**

O estado de progresso deve ser calculado baseado na contagem real de registros no Turso:

```
progresso% = (capitulos_aprovados / capitulos_totais_estimados) * 100
```

Se `capitulosEstimados` do briefing = 10 e há 7 capítulos aprovados no Turso → progresso = 70%.

---

### ETAPA 6 — REVISÃO (Detalhado)

A revisão é um passo crítico que garante a qualidade antes da aprovação final. O sistema deve:

1. **Analisar automaticamente** usando IA ou regras definidas:
   - Verificar consistência com briefing e blueprint
   - Detectar contradições entre capítulos
   - Identificar repetições de conteúdo
   - Avaliar fidelidade ao tom e gênero especificado

2. **Apresentar ao autor** em interface clara:
   - Lista de problemas encontrados
   - Trechos exemplificados de cada problema
   - Sugestões de correção

3. **Permitir ao autor:**
   - Aprovar conteúdo diretamente
   - Solicitar revisão específica de problemas
   - Rejeitar e solicitar nova geração
   - Aprov parciais (aprovar alguns capítulos, manter outros em revisão)

---

### ETAPA 7 — APROVAÇÃO (Detalhado)

O estado de aprovação deve ser rigorosamente rastreado:

**Registro de Aprovação:**

```typescript
interface RegistroAprovacao {
  capituloId: string;
  aprovadoEm: Date;
  aprovadoPor: string; // ID do autor
  versaoCapitulo: number;
  observacoes?: string;
}
```

**Regra de Não Substituição Silenciosa:**

```
QUANDO um capítulo estiver com status 'aprovado':
- NÃO permita nova geração que substitua esse conteúdo sem
- EXIBIR aviso: "Este capítulo já foi aprovado. Para alterações, solicite revisão."
- EXIGIR confirmação explícita do autor para qualquer modificação
- MANTER histórico de versões para rastreamento
```

---

## 2. Geração de Livro Completo

### Funcionalidade do Botão "Gerar Livro Completo"

O botão deve executar o pipeline completo, não apenas gerar sinopse ou índice. A execução deve:

1. **Verificar o blueprint** — confirmar que estrutura existe e está completa
2. **Planejar a produção** — dividir em tarefas recuperáveis
3. **Gerar os capítulos** — iterar sobre cada capítulo do índice
4. **Produzir as páginas** — gerar conteúdo dentro de cada capítulo
5. **Atualizar a memória** — registrar o que foi gerado
6. **Validar a continuidade** - checar conectividade entre capítulos
7. **Persistir cada resultado** — salvar no Turso imediatamente após cada etapa
8. **Atualizar o progresso** - refletir dados reais do banco
9. **Disponibilizar o manuscrito** - tornar o conteúdo disponível para revisão

### Executar em Tarefas Recuperáveis

A geração **não pode** depender de uma única chamada gigante de IA. Deve ser dividir em:

- **Tarefa por capítulo:** Cada capítulo é gerado como uma unidade independente
- **Tarefa por página:** Dentro de cada capítulo, pode ser dividido por seções/páginas
- **Checkpoint a cada N palavras:** Salvar progresso a cada intervalo de tempo/tokens
- **Fallback para manual:** Se a IA falhar, permitir retomada manual ou com parâmetros ajustados

**Padrão de Execução:**

```
1. ValidarBlueprint()
2. Para cada capítulo no índice:
   a. VerificarContextoAnterior()
   b. GerarCapitulo()
      i.  MontarPrompt(briefing, blueprint, planejamento, contexto_anterior)
      ii. Chamar IA(gemini-1.5-flash, prompt, config)
      iii. ValidarResposta()
      iii. SalvarNoTurso()
      iv. AtualizarMemoria()
   c. AtualizarProgresso()
3. GerarManuscritos()
4. RetornarStatusFinal()
```

---

## 3. Controle de Produção

### Estados Estaduais Claros

O diagrama de estados deve ser implementado rigorosamente:

```
+--------+     +----------+     +-----------+     +--------------+
| rascunho| -> | briefing_  | -> | blueprint_  | -> | aprovando_   |
+--------+     | concluido  |     | concluido  |     | ndo_genera   |
               +----------+     +-----------+     +--------------+
                  |                          |              |
                  v                          v              v
               +--------+         +-----------+     +--------------+
               | em_ger | -> | parcial-  | -> | aguardando   |
               | ation  |         | mente_    |     | revisao      |
               +--------+         +-----------+     +--------------+
                  |                          |              |
                  v                          v              v
               +--------+         +-----------+     +--------------+
               | falha_ | -> | concluido | -> | exportando   |
               | recurs |         |         |     +--------------+
               | vel    |
               +--------+
```

### Atualização do Progresso Baseada em Dados Reais

O progresso deve ser calculado a partir do banco de dados:

```typescript
interface ProgressoProducao {
  percentual: number;          // 0-100
  capitulosTotal: number;      // Do briefing
  capitulosConcluidos: number; // Do Turso (status 'aprovado')
  capitulosEmGeracao: number;  // Status 'em_generacao'
  paginasGeradas: number;      // Total de páginas/blocos de conteúdo
  palavrasTotais: number;      // Soma de todas as palavras geradas
  ultimaAtualizacao: Date;
  estadoAtual: EstadosProducao;
}
```

Cálculo exemplo:
- `capitulosTotal` = 10 (do briefing)
- `capitulosConcluidos` = 7 (query no Turso: `status: 'aprovado'`)
- `percentual` = (7 / 10) * 100 = 70%

---

## 4. Geração Incremental

### Funcionalidades

1. **Gerar Próxima Página**

   - Identificar a próxima seção não gerada no capítulo atual
   - Usar contexto do último conteúdo gerado
   - Gerar apenas o segmento seguinte

2. **Gerar Próxima Seção**

   - Similar ao acima, mas em nível de seção dentro do capítulo

3. **Gerar Próximo Capítulo**

   - Após aprovação dos capítulos anteriores
   - Considerar conexão narrativa e transições
   - Manter consistência com blueprint

4. **Gerar Todas as Páginas**

   - Iterar sobre todos os capítulos e seções não gerados
   - Mostrar progresso em tempo real
   - Salvar cada segmento concluído

5. **Retomar Geração Interrompida**

   - Identificar onde a geração parou (último checkpoint)
   - Recuperar contexto salvo (último capítulo/página gerado)
   - Continuar a partir do ponto de interrupção

6. **Regenerar Conteúdo Selecionado**

   - Permitir selecionar um capítulo/página existente
   - Gerar nova versão mantendo o contexto geral
   - Manter histórico de versões para comparação

### Evitar Duplicação de Páginas

- Cada segmento gerado deve ter `geracaoId` único
- Ao regenerar, verificar se o conteúdo já existe e substituir apenas o selecionado
- Manter histórico: `historicoGeracoes: Array<{versao, data, observacoes}>`
- Nunca sobrescrever conteúdo aprovado sem autorização explícita

---

## 5. Flexibilidade Editorial

### Gêneros Suportados

O motor não deve impor uma única estrutura narrativa. Deve adaptar-se:

| Gênero | Estrutura Esperada | Observações |
|--------|-------------------|-------------|
| `ficcao` | Livre, criativa | Foco em enredo e personagens |
| `romance` | Foco em relação/emocional | Desenvolvimento de relacionamentos |
| `fantasia` | Mundo-building, magia/sistemas | Consistência de regras do mundo |
| `historia` | Baseada em fatos reais | Precisão histórica, referências |
| `filosofia` | Argumentativo, estruturado | Teses, argumentos, contra-argumentos |
| `teologia` | Doutrinário, religioso | Textos sagrados ou explicativos |
| `desenvolvimento_humano` | Prático, orientado-a-ação | Ferramentas, exercícios, reflexões |
| `biografias` | Cronológico, fatual | Vida da pessoa, marcos históricos |
| `manuais_tecnicos` | Procedimental, instrucional | Passos, listas, diagramas |
| `ensaios` | Reflexivo, analítico | Tese desenvolvida ao longo do texto |

### Adaptabilidade por Gênero

O prompt enviado à IA deve ser dinamicamente ajustado baseado no gênero:

```typescript
function gerarPromptSeguradoGenero(briefing: BriefingData, genero: string) {
  const base = `
    TONO: ${briefing.tom}
    GÊNERO: ${genero}
    PÚBLICO: ${briefing.publico}
  `;

  const generoSpecifics = {
    fantasia: 'CONSTRUIR mundo consistente com regras de magia/sociedade. MANTER consistência em todas as páginas.',
    romance: 'FOCAR no desenvolvimento emocional e relacionamentos entre personagens.',
    ficcao: 'CRIAR enredo original com giros inesperados mas coerentes.',
    filosofia: 'DESENVOLVER tese argumentativa com lógica consistente ao longo de todo o texto.',
    desenvolvimento_humano: 'PROVER ferramentas práticas, exercícios reflexivos e ações concretas.',
    manual_tecnico: 'FORNECER instruções passo-a-passo claras e completas.',
    ensaio: 'DESENVOLVER argumento analítico com introdução, desenvolvimento e conclusão coerentes.'
  };

  return `${base}\n${generoSpecifics[genero] || ''}`;
}
```

---

## 6. Testes de Aceitação

### Criação de Obra de Teste

Deve ser criado um briefing de teste com dados reais e o pipeline deve ser executado do início ao fim.

**Briefing de Teste Exemplo:**

```typescript
briefingTeste: {
  titulo: "O Caminho da Sombra",
  autor: "João Silva",
  genero: "fantasia",
  publico: "jovens adultos 16-25",
  tom: "misterioso e épico",
  referencias: ["O Senhor dos Anéis", "A Song of Ice and Fire"],
  premissa: "Em um mundo onde as sombras ganham vida, um jovem descobre que tem o poder de controlar a luz.",
  objetivo: "Entretenimento com reflexões sobre poder e responsabilidade",
  capitulosEstimados: 10,
  extensaoPretendida: 50000, // 50 mil palavras
  restricoes: ["Sem conteúdo gráfico violento excessivo"]
}
```

### Comprovações Obrigatórias

O teste deve comprovar (usando provedor real autorizado, não simulado):

- [ ] **Blueprint criado** — estrutura salva no Turso com todos os elementos
- [ ] **Índice persistido** — lista de capítulos com objetivos e estimativas
- [ ] **Capítulos criados** — cada um dos 10 capítulos tem conteúdo gerado e salvo
- [ ] **Páginas geradas** — contagem de páginas/blocos de conteúdo dentro de cada capítulo
- [ ] **Contagem de palavras correta** — total aproximado próximo do estimado (50.000)
- [ ] **Continuidade contextual** — personagens, locais e eventos mantêm consistência de um capítulo ao outro
- [ ] **Aprovação persistida** — ao aprovar um capítulo, o status se mantém após recarregar
- [ ] **Recuperação após reinicialização** — fechar e reabrir a aplicação mantém todos os dados gerados

### Execução do Teste

1. Criar briefing de teste via interface ou API
2. Executar pipeline completo (briefing → blueprint → planejamento → geração → revisão → aprovação)
3. Verificar cada item da lista de comprovações acima
4. Registrar resultados e identificar gaps
5. Ajustar parâmetros se necessário

---

## ENTREGÁVEIS DA MISSÃO 03

### Documentos a Criar

1. **Documentação do Motor Editorial** — visão geral do pipeline, etapas, tipos de dados
2. **Contratos de Dados** — interfaces TypeScript para briefing, blueprint, planejamento de capítulo, resultado de geração, revisão, aprovação
3. **Fluxos de Execução** — diagramas e descrições detalhadas de cada etapa do pipeline
4. **Exemplos de Execução** — exemplos de prompts, respostas da IA, salvamento no banco
5. **Resultados dos Testes de Aceitação** — relatório dos testes com a obra de teste, o que passou/ficou a cargo e correções necessárias

### Restrições Importantes

- **Não declarar geração completa** se houver páginas ausentes — todos os capítulos e páginas mencionados no briefing devem ser gerados e persistidos
- **Não confundir páginas planejadas com páginas efetivamente escritas** — o relatório deve distinguir entre:
  - *Planejado*: quantidade de capítulos/páginas especificada no briefing
  - *Efetivamente escritas*: quantidade de capítulos/páginas com conteúdo gerado e persistido no Turso

### Padrões de Qualidade

- **Continuidade Contextual:** Personagens, locais e eventos devem manter consistência de um capítulo ao outro. O sistema deve rastrear referências cruzadas.
- **Fidelidade ao Briefing:** O conteúdo gerado deve respeitar o que foi prometido no briefing (gênero, tom, objetivo, restrições).
- **Contagem de Palavras:** De próxima do valor estimado (margem de 10-15% é aceitável por variação de tokens da IA).
- **Aprovação Significativa:** Nenhum conteúdo deve ser marcado como "aprovado" sem que o autor tenha revisado e confirmado explicitamente.

---