# 05 — Exemplos de Execução do Motor Editorial

## 1. Introdução

Esta seção dokumenta exemplos de execução do Motor Editorial do ORÁCULO, demonstrando como o pipeline funciona do início ao fim. Estes exemplos servem como referência para desenvolvedores e para a execução dos testes de aceitação (Missão 03, Seção 2).

**Importante:** Todos os exemplos abaixo assumem que o provedor de IA (Gemini API) está devidamente configurado com chave válida e que o banco de dados Turso está acessível com credenciais corretas.

---

## 2. Exemplo 1: Criação Completa de Obra (Do Zero)

### 2.1 Cenário

Criar uma obra de fantasia de 10 capítulos com ~50.000 palavras, do briefing até a aprovação final.

### 2.2 Etapas Executadas

#### Etapa A: Criar Briefing

```json
POST /api/briefing
{
  "titulo": "O Caminho da Sombra",
  "autor": "João Silva",
  "genero": "fantasia",
  "publico": "jovens adultos 16-25",
  "tom": "misterioso e épico",
  "referencias": ["O Senhor dos Anéis", "A Song of Ice and Fire"],
  "premissa": "Em um mundo onde as sombras ganham vida, um jovem descobre que tem o poder de controlar a luz.",
  "objetivo": "entretenimento",
  "capitulosEstimados": 10,
  "extensaoPretendida": 50000,
  "restricoes": ["Sem conteúdo gráfico violento excessivo"]
}
```

**Resposta esperada:**
```json
{
  "success": true,
  "data": {
    "id": "brief-001",
    "titulo": "O Caminho da Sombra",
    "autor": "João Silva",
    "genero": "fantasia",
    "publico": "jovens adultos 16-25",
    "tom": "misterioso e épico",
    "referencias": ["O Senhor dos Anéis", "A Song of Ice and Fire"],
    "premissa": "Em um mundo onde as sombras ganham vida, um jovem descobre que tem o poder de controlar a luz.",
    "objetivo": "entretenimento",
    "capitulosEstimados": 10,
    "extensaoPretendida": 50000,
    "restricoes": ["Sem conteúdo gráfico violento excessivo"],
    "status": "concluido",
    "criadoEm": "2026-12-21T14:30:00.000Z",
    "atualizadoEm": "2026-12-21T14:30:00.000Z"
  }
}
```

#### Etapa B: Gerar Blueprint (via IA)

O frontend monta o seguinte prompt e envia para o provedor de IA:

```
Prompt de Geração de Blueprint:

"Você é um editor literário especializado. Gere um blueprint estruturado para a seguinte obra:

TÍTULO: O Caminho da Sombra
AUTOR: João Silva
GÊNERO: fantasia
PÚBLICO: jovens adultos 16-25
TOM: misterioso e épico
PREMISSA: Em um mundo onde as sombras ganham vida, um jovem descobre que tem o poder de controlar a luz.
OBJETIVO: entretenimento

Gere:
1. Conceito central (o que a obra realmente é sobre, em 2 frases)
2. Tese da obra (argumento principal, para não-ficção/fantasia: a mensagem sobre poder e responsabilidade)
3. Sinopse (1-2 parágrafos)
4. Estrutura geral (como o livro está organizado)
5. Índice detalhado (10 capítulos com número, título, objetivo em 1 frase, estimativa de palavras por capítulo)
6. Para cada capítulo: argumentos-chave, referências a elementos mitológicos/literários, conexão com o capítulo anterior, transição para o próximo capítulo"

Responda em JSON estruturado com os tipos: ConceitoCentral, TeseDaObra, Sinopse, EstruturaGeral, Indice (com capitulos array contendo numero, titulo, objetivo, estimativaPalavras), capitulos (objetivo, argumentos, referencias, conexaoCapituloAnterior, transicaoProximo, estimativaPalavras).
```

**Resposta esperada (exemplo simplificado):**

```json
{
  "conceitoCentral": "A luta entre luz e sombra em um mundo onde as sombras têm consciência própria.",
  "teseDaObra": "O poder traz responsabilidade, e o uso indevido leva à perdição.",
  "sinopse": "Em um mundo onde as sombras ganham vida, o jovem Kael descobre seu dom de controlar a luz e deve navegar por uma sociedade dividida entre aqueles que temem suas habilidades e aqueles que buscam explorá-las.",
  "estruturaGeral": "Trilogia em um volume: a descoberta do poder (capítulos 1-3), a ascensão e os conflitos (capítulos 4-7) e a resolução final (capítulos 8-10).",
  "indice": {
    "capitulos": [
      {"numero": 1, "titulo": "O Despertar", "objetivo": "Apresentar o mundo e o protagonista", "estimativaPalavras": 5000},
      {"numero": 2, "titulo": "As Sombras se Manifestam", "objetivo": "Introduzir o conflito central", "estimativaPalavras": 5000},
      ... (capítulos 3-10)
    ]
  },
  "capitulos": [
    {"numero": 1, "titulo": "O Despertar", "objetivo": "Apresentar o mundo e o protagonista", "argumentos": ["introdução do mundo", "incidente que concede poderes"], "referencias": ["mitologia celta"], "conexaoCapituloAnterior": null, "transicaoProximo": "No capítulo 2, Kael descobre o amuleto que desencadeia seus poderes", "estimativaPalavras": 5000},
    {"numero": 2, "titulo": "As Sombras se Manifestam", "objetivo": "Introduzir o conflito central", "argumentos": ["primeira manifestação das sombras", "reação da vila"], "referencias": ["mitologia nórdica"], "conexaoCapituloAnterior": "Kael recebeu o amuleto no capítulo 1", "transicaoProximo": "Kael busca treinamento com o mestre local", "estimativaPalavras": 5000},
    ... (capítulos 3-10)
  ]
}
```

**Salvar Blueprint:**

```json
POST /api/blueprint
{
  "briefingId": "brief-001",
  "conceitoCentral": "...",
  "teseDaObra": "...",
  "sinopse": "...",
  "estruturaGeral": "...",
  "indice": {...},
  "capitulos": [...],
  "versao": 1,
  "criadoEm": "2026-12-21T14:35:00.000Z",
  "atualizadoEm": "2026-12-21T14:35:00.000Z"
}
```

#### Etapa C: Planejar Capítulos

Interface exibe o índice gerado e permite editar o planejamento de cada capítulo. Para o Capítulo 1, preencher:

```json
POST /api/planejamento/1
{
  "numero": 1,
  "titulo": "O Despertar",
  "objetivo": "Apresentar o mundo e o protagonista Kael, estabelecer o status quo antes do incidente que concede poderes",
  "conteudoObrigatorio": ["cena de abertura do mundo", "apresentação de Kael", "incidente que concede poderes"],
  "referencias": ["mitologia celta sobre deuses das sombras", "arqueto do herói"],
  "argumentos": ["revelação dos poderes", "primeiro contato com o amuleto"],
  "conexaoAnterior": null, // Capítulo 1 é o início
  "transicaoProximo": "No capítulo 2, Kael descobre o amuleto que desencadeia seus poderes",
  "estimativaPalavras": 5000
}
```

Repetir para capítulos 2-10, cada um com objetivos, argumentos e conexões específicas.

#### Etapa D: Gerar Capítulos (lote ou individual)

**Opção 1: Gerar Capítulo Individual (ex: Capítulo 1)**

```json
POST /api/geracao/gerar-capitulo
{
  "capituloId": "cap-001",
  "planejamento": {
    "numero": 1,
    "titulo": "O Despertar",
    "objetivo": "Apresentar o mundo e o protagonista Kael, estabelecer o status quo antes do incidente que concede poderes",
    "conteudoObrigatorio": ["cena de abertura do mundo", "apresentação de Kael", "incidente que concede poderes"],
    "referencias": ["mitologia celta sobre deuses das sombras"],
    "argumentos": ["revelação dos poderes", "primeiro contato com o amuleto"],
    "conexaoAnterior": null,
    "transicaoProximo": "No capítulo 2, Kael descobre o amuleto que desencadeia seus poderes"
  },
  "contextoAnterior": null // Primeiro capítulo, não há anterior
}
```

**Resposta esperada:**

```json
{
  "success": true,
  "data": {
    "id": "gen-001-cap-1",
    "capituloId": "cap-001",
    "numeroCapitulo": 1,
    "titulo": "O Despertar",
    "conteudo": "# O Despertar\n\n[...conteúdo markdown de ~5000 palavras...]\n\n---\n*Gerado em 2026-12-21 por gemini-1.5-flash. Fidelidade ao briefing: 82%.*",
    "palavras": 5028,
    "geradoEm": "2026-12-21T14:45:00.000Z",
    "modeloIA": "gemini-1.5-flash",
    "promptHash": "a1b2c3d4e5f6...",
    "fidelidadeAoBriefing": 82,
    "conectividade": "nova_linha" // primeito capítulo, não há conexão anterior
  }
}
```

**Salvar Geração no Turso:**

Os dados acima são salvos via `POST /api/geracao/gerar-capitulo` ou endpoint similar, atualizando o status do capítulo e adicionando ao `ProgressoProducao`.

#### Etapa E: Repetir para Capítulos 2-10

Cada capítulo é gerado com contexto do anterior:

- **Capítulo 2** tem `contextoAnterior`: conteúdo gerado do Capítulo 1 (ou resumo dos eventos principais)
- **Capítulo 3** tem contexto do Capítulo 2, e assim por diante
- A `fidelidadeAoBriefing` deve permanecer acima de 70% em geral
- A `conectividade` deve ser `'continuada'` para capítulos após o primeiro

#### Etapa F: Revisão de Todos os Capítulos

Para cada capítulo gerado:

```json
POST /api/revisao/analisar
{
  "conteudoId": "gen-001-cap-1"
}
```

**Resultado esperada:**

```json
{
  "success": true,
  "data": {
    "id": "rev-001-cap-1",
    "conteudoId": "gen-001-cap-1",
    "aprovado": false,
    "problemas": [
      {
        "tipo": "fidelidade",
        "descricao": "Primeiro parágrafo menciona nome 'Kael' mas o briefing não definiu esse nome específico",
        "trechoAfectado": "# O Despertar\\n\\nKael acordou ao som...",
        "sugestao": "Remover referência a nome próprio ou adicionar ao briefing",
        "gravidade": "moderada"
      }
    ],
    "observacoesGerais": "Conteúdo boa fidelidade ao conceito central, mas atenção ao nome do protagonista.",
    "status": "revisar"
  }
}
```

**Ações:**
- Se `aprovado: true` → `POST /api/revisao/aprovar` com `RegistroAprovacao`
- Se `aprovado: false` → solicitar revisão (digitar problemas ou regenerar capítulo)

#### Etapa G: Aprovação Final

Após todos os capítulos gerados e revisados:

```json
POST /api/revisao/aprovar
{
  "registroAprovacao": {
    "capituloId": "cap-001",
    "conteudoId": "gen-001-cap-1",
    "aprovadoEm": "2026-12-21T15:00:00.000Z",
    "aprovadoPor": "João Silva",
    "versaoCapitulo": 1,
    "observacoes": "Primeiro capítulo aprovado. Fidelidade adequada ao briefing.",
    "impediuSubstituicaoSilenciosa": true
  }
}
```

Repetir para capítulos 2-10. Ao aprovar o último capítulo (10):

- Verificar `ProgressoProducao`: percentual deve estar próximo de 100%
- Habilitar exportação do manuscrito

#### Etapa H: Recuperação após Reinicialização (Teste)

1. Fechar navegador
2. Reabrir e acessar a obra
3. Verificar que:
   - Briefing permanece: ✅
   - Blueprint permanece: ✅
   - Capítulo 1 conteúdo e aprovação: ✅
   - Capítulo 10 conteúdo e aprovação: ✅
   - Progresso: 100% (10 de 10 capítulos)
4. **Critério passado** se ≥ 80% dos dados recuperados

---

## 3. Exemplo 2: Geração Incremental (Retomar após Interrupção)

### 3.1 Cenário

Usuário estava gerando o Capítulo 5 quando a conexão internet caiu. Ao reconectar, deseja retomar a geração.

#### Etapa A: Detectar Estado Salvo

Sistema verifica `localStorage`/`IndexedDB` e Turso:

- Capítulo 1-4: aprovados e salvos
- Capítulo 5: geração interrompida (último checkpoint: após 30% do conteúdo)
- Capítulos 6-10: não iniciados

#### Etapa B: Retomar Geração

```json
POST /api/geracao/gerar-capitulo
{
  "capituloId": "cap-005",
  "planejamento": {
    "numero": 5,
    "titulo": "O Clímax",
    "objetivo": "O confronto final entre o protagonista e o antagonista",
    "conteudoObrigatorio": ["confronto físico", "revelação do verdadeiro antagonista", "sacrifício ou vitória"],
    "referencias": ["Capítulo 4 -.setup do conflito", "Arquéto do clímax"],
    "argumentos": ["combatente início", "ponto de virada", "desfecho"],
    "conexaoAnterior": "No Capítulo 4, o antagonista sequestrou a aliada do protagonista",
    "transicaoProximo": "No Capítulo 6, o protagonista emerge vitorioso mas mudado"
  },
  "contextoAnterior": "Conteúdo gerado do Capítulo 4 (primeiros 30% do Capítulo 5 já haviam sido gerados antes da interrupção). Sistema deve preservar o gerado e continuar do ponto 31%."
}
```

#### Etapa C: Recuperar e Continuar

Sistema:

1. Recupera último conteúdo salvo do Capítulo 5 (30% gerado antes da interrupção)
2. Gera o restante (70% faltante) com contexto do Capítulo 4 e do próprio Capítulo 5 (primeira parte)
3. Salva o capítulo completo
4. Atualiza `ProgressoProducao`:
   - `capitulosConcluidos`: 4 (capítulos 1-4)
   - `capitulosEmGeracao`: 0 (capítulo 5 já concluído)
   - `percentual`: (4 / 10) * 100 = 40%

#### Etapa C: Verificar Recuperação

- Confirmar que Capítulo 5 agora tem conteúdo completo (palavras > 0)
- Confirmar que aprovação do Capítulo 5 está disponível
- Confirmar que Chapters 6-10 ainda precisam ser gerados
- **Critério passado** se Capítulo 5 contento está completo e consistente com capítulos anteriores

---

## 4. Exemplo 3: Recuperação após Falha de Provedor

### 4.1 Cenário

Durante a geração do Capítulo 3, a Gemini API retorna erro 429 (rate limit).

#### Etapa A: Detectar Falha

```json
{
  "error": {
    "code": "429",
    "message": "Quota exceeded. Daily limit reached.",
    "retryable": true
  }
}
```

#### Etapa B: Ativar Fallback (se configurado)

1. Tentar provedor alternativo (OpenAI GPT-4) com chave configurada
2. Se fallback falhar também:
   - Marcar geração como `falha_recuperavel`
   - Salvar `AIGenerationLog`:
     ```json
     {
       "bookId": "brief-001",
       "chapterId": "cap-003",
       "model": "gemini-1.5-flash",
       "status": "falha",
       "erroCodigo": "IA_RATE_LIMIT",
       "contexto": "Tentativa de gerar capítulo 3 de 10",
       "timestamp": "2026-12-21T15:30:00.000Z"
     }
     ```
3. Notificar usuário:
   - Toast: "Limite de taxa da IA excedido. Capítulo 3 será regenerado quando a quota reiniciar, ou você pode tentar com provedor alternativo."
   - Opcional: oferecer continuidade manual (usuário digita trecho do capítulo)

#### Etapa C: Retomar quando Quota Reiniciar

1. Usuário aguarda reinício da quota (geralmente 24h para contas gratuitas, ou imediatas para contas pagas)
2. Ou usuário troca para provedor alternativo com chave válida
3. Retomar Etapa A para gerar Capítulo 3

#### Etapa D: Verificar Recuperação

- Gerar Capítulo 3 novamente (com sucesso dessa vez)
- Confirmar que `fidelidadeAoBriefing` está dentro do esperado
- Confirmar que conectividade com Capítulo 2 e Capítulo 4 está mantida
- **Critério passado** se Capítulo 3 agora está completo e aprovado

---

## 5. Exemplo 4: Contagem de Palavras e Validação

### 5.1 Cenário

Validar que a contagem de palavras totais está dentro da margem esperada.

#### Etapa A: Coletar Dados

Após gerar todos os 10 capítulos:

```typescript
// Coletar do Turso ou estado global
const capitulos = await fetch('/api/produao/progresso/brief-001');
const totalPalavras = capitulos.data.palavrasTotais;
const capitulosEstimados = 10;
const extensaoPretendida = 50000;
```

#### Etapa B: Validar

```typescript
const margemMinima = extensaoPretendida * 0.9; // 45.000
const margemMaxima = extensaoPretendida * 1.1; // 55.000

if (totalPalavras >= margemMinima && totalPalavras <= margemMaxima) {
  console.log(`✅ Contagem de palavras válida: ${totalPalavras} palavras (estimativa: ${extensaoPretendida})`);
} else {
  console.warn(`⚠️ Contagem de palavras fora da margem: ${totalPalavras} palavras (esperado: ${margemMinima}-${margemMaxima})`);
}
```

#### Etapa B: Cenários Possíveis

| Total de Palavras | Status | Ação |
|------------------|--------|------|
| 45.000 - 55.000 | ✅ Dentro da margem | Prosseguir com aprovação |
| 40.000 - 44.999 | ⚠️ Abaixo da margem | Considerar regenerar alguns capítulos ou aceitar com anotação |
| 55.001 - 60.000 | ⚠️ Acima da margem | Aceitar ou regenerar trechos curtos |
| < 40.000 ou > 60.000 | ❌ Fora da margem | Reexaminar: regenerar capítulos ou ajustar estimativa no briefing |

---

## 6. Exemplo 5: Validação de Continuidade Contextual

### 5.1 Cenário

Verificar que personagens e locais mantêm consistência entre capítulos consecutivos.

#### Etapa A: Coletar Dados

Para cada par de capítulos consecutivos (1-2, 2-3, ..., 9-10):

```typescript
// Exemplo simplificado - em implementação real, usar hash/ID de personagens/locais
const capitulos = await fetchAllCapitulos(); // dos 10 capítulos

function verificarContinuidade(capituloAnterior, capituloAtual) {
  const problemas = [];
  
  // Verificar personagens mencionados
  const personagensAnterior = extrairPersonagens(capituloAnterior.conteudo);
  const personagensAtual = extrairPersonagens(capituloAtual.conteudo);
  
  // Verificar se personagens sumiram sem explicação
  const personagensSomiram = personagensAnterior.filter(p => !personagensAtual.includes(p));
  if (personagensSomiram.length > 0) {
    // Verificar se foram explicados
    const explicados = personagensSomiram.filter(p => 
      capituloAtual.conteudo.includes(`${p} foi embora` || `${p} morreu` || `${p} saiu da história`)
    );
    if (explicados.length < personagensSomiram.length) {
      problemas.push(`Personagens sumiram sem explicação: ${personagensSomiram.join(', ')}`);
    }
  }
  
  // Verificar locais consistentes
  const locaisAnterior = extrairLocais(capituloAnterior.conteudo);
  const locaisAtual = extrairLocais(capituloAtual.conteudo);
  const locaisMudaramSemExplicacao = locaisAnterior.filter(l => !locaisAtual.includes(l) && !ehExplicado(l, capituloAtual.conteudo));
  if (locaisMudaramSemExplicacao.length > 0) {
    problemas.push(`Locais mudaram sem explicação: ${locaisMudaramSemExplicacao.join(', ')}`);
  }
  
  return {
    problemas,
    ehContinuidade: problemas.length === 0
  };
}
```

#### Etapa B: Critérios de Passagem

Para cada par de capítulos consecutivos:

- ✅ **Passagem** se `ehContinuidade: true` (nenhum problema detectado)
- ⚠️ **Aviso** se `ehContinuidade: false` mas problemas são leves (ex: personagem mencionado apenas no capítulo anterior e não no seguinte - aceitável se ele viajar para outro local)
- ❌ **Falha** se `ehContinuidade: false` e há problemas significativos (personagens sumiram sem explicação, locais mudaram sem explicação, contradição de eventos chave)

#### Etapa C: Relatório Consolidado

```json
{
  "paresAnalisados": 9, // 10 capítulos = 9 pares consecutivos
  "paresComContinuidade": 8,
  "paresComProblema": 1,
  "problemas": [
    {
      "par": "Capítulo 3 → Capítulo 4",
      "problemas": ["Personagem 'Maga Selene' sumiu sem explicação"],
      "recomendacao": "Adicionar linha de diálogo explicando que ela retornou ao seu reino natal"
    }
  ],
  "continuidadeGlobal": "8 de 9 pares mantêm consistência. 1 par requer ajuste menor."
}
```

---