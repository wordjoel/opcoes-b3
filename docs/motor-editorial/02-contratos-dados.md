# 02 — Contratos de Dados do Motor Editorial

## 1. Visão Geral

Esta seção dokumenta os tipos TypeScript e contratos de dados que fundamentam o Motor Editorial do ORÁCULO. Todos os contratos devem ser **independentes da interface** e **reutilizáveis** tanto pelo Editor quanto pelo Montador de Livros.

## 2. Interfaces de Domínio

### 2.1 Briefing (ETAPA 1)

```typescript
interface BriefingData {
  id: string;                   // UUID do briefing no banco
  titulo: string;
  autor: string;
  genero: string;              // fiction, romance, fantasy, historia, filosofia, teologia, desenvolvimento_humano, biografias, manuales_technicos, ensaios
  publico: string;             // "jovens adultos 16-24", "adultos 30-50", etc.
  tom: string;                 // "misterioso", "inspirador", "formal", "informal", "academico"
  referencias: string[];       // ["O Senhor dos Anéis", "Crônica de uma Morte Anunciada"]
  premissa: string;            // Premissa central da obra
  objetivo: string;            // "entretenimento", "educacao", "reflexao", "documentacao"
  capitulosEstimados: number;  // Número de capítulos planejados
  extensaoPretendida: number;  // Em palavras (ex: 50000)
  restricoes: string[];        // ["Sem violência gráfica excessiva", "Sem referências religiosas"]
  criadoEm: Date;
  atualizadoEm: Date;
  status: 'rascunho' | 'concluido' | 'em_diagnostico';
  metadata?: {
    version: number;
    fonte?: 'usuario' | 'importado' | 'IA_gerada';
  };
}
```

### 2. Blueprint (ETAPA 3)

```typescript
interface BlueprintData {
  id: string;
  briefingId: string;
  conceitoCentral: string;          // O "core" da obra
  teseDaObra?: string;              // Apenas para não-ficção/acadêmica
  sinopse: string;                  // Resumo 1-2 parágrafos
  estruturaGeral: string;           // Visão geral da organização
  indice: IndiceData;
  capitulos: CapituloBlueprint[];
  criadoEm: Date;
  atualizadoEm: Date;
  versao: number;                   // Versionamento otimista
}

interface IndiceData {
  capitulos: IndiceCapitulo[];
}

interface IndiceCapitulo {
  numero: number;
  titulo: string;
  subtitulo?: string;
  objetivo: string;
  subSeções?: string[];           // Nomes das seções, não detalhes
  estimativaPalavras: number;
}

interface CapituloBlueprint {
  id: string;
  numero: number;
  titulo: string;
  subtitulo?: string;
  objetivo: string;
  argumentos?: string;             // Pontos-chave a serem abordados
  referencias?: string;           // Fontes, livros, pesquisas
  conexaoCapituloAnterior?: string; // Resumo do que o capítulo anterior trata
  transicaoParaProximo?: string;    // Como conduzir ao próximo capítulo
  estimativaPalavras: number;
}
```

### 3. Planejamento de Capítulo (ETAPA 4)

```typescript
interface PlanejamentoCapitulo {
  numero: number;
  titulo: string;
  objetivo: string;               // O que este capítulo deve alcançar
  conteudoObrigatorio: string[]; // Elementos que MUST estar presentes
  referencias: string[];          // Fontes, livros, artigos
  argumentos: string[];          // Pontos de discussão / acontecimentos-chave
  conexaoAnterior?: string;      // Referência ao capítulo anterior
  transicaoProximo?: string;     // Ponte para o próximo capítulo
  estimativaPalavras: number;    // Palavras esperadas para este capítulo
  cenas?: CenaPlanejada[];
}

interface CenaPlanejada {
  titulo: string;
  objetivo: string;
  duracaoEstimadaPalavras?: number;
}
```

### 4. Resultado da Geração (ETAPA 5)

```typescript
interface ConteudoGerado {
  id: string;
  capituloId: string;
  numeroCapitulo: number;
  titulo: string;                // Título do capítulo ou da seção gerada
  conteudo: string;              // Conteúdo em Markdown ou texto puro
  numeroPagina?: number;         // Se aplicável (para layout de livro)
  numeroCena?: number;           // Se h divisão em cenas
  palavras: number;              // Contagem real de palavras
  geradoEm: Date;
  modeloIA: string;              // "gemini-1.5-flash", etc.
  promptHash: string;            // Hash do prompt para idempotência
  fidelidadeAoBriefing: number;  // 0-100, avaliação automática
  conectividade: 'continuada' | 'quebrada' | 'nova_linha'; // Conexão com capítulo anterior
}
```

### 5. Resultado da Revisão (ETAPA 6)

```typescript
interface ResultadoRevisao {
  id: string;
  conteudoId: string;            // ID do conteúdo gerado que foi revisado
  capituloId: string;
  aprovado: boolean;             // true = aprovado, false = precisa revisar
  problemas: Array<ProblemaRevisao>;
  observacoesGerais?: string;
  status: 'aprovado' | 'revisar' | 'rejeitar';
  revisadoEm: Date;
  revisadoPor: string;           // ID do autor ou "sistema_automatico"
}

interface ProblemaRevisao {
  tipo: 'coerencia' | 'repeticao' | 'contradicao' | 'clareza' | 'literaria' | 'fidelidade';
  descricao: string;
  trechoAfectado?: string;       // Trecho do conteúdo onde o problema foi encontrado
  sugerencia?: string;           // Sugestão de correção (opcional)
  gravidade: 'leve' | 'moderada' | 'severa';
}
```

### 5. Registro de Aprovação

```typescript
interface RegistroAprovacao {
  capituloId: string;
  conteudoId: string;
  aprovadoEm: Date;
  aprovadoPor: string;           // ID do autor ou "sistema"
  versaoCapitulo: number;
  observacoes?: string;
  impediuSubstituicaoSilenciosa: boolean; // Flag para garantir que não será sobrescrito sem permissão
}
```

### 6. Estados de Produção

```typescript
enum EstadoProducao {
  rascunho = 'rascunho',
  briefing_concluido = 'briefing_concluido',
  blueprint_concluido = 'blueprint_concluido',
  aguardando_generacao = 'aguardando_generacao',
  em_generacao = 'em_generacao',
  parcialmente_gerado = 'parcialmente_gerado',
  aguardando_revisao = 'aguardando_revisao',
  parcialmente_aprovado = 'parcialmente_aprovado',
  concluido = 'concluido',
  falha_recuperavel = 'falha_recuperavel',
}

interface ProgressoProducao {
  percentual: number;            // 0-100
  capitulosTotal: number;        // Do briefing
  capitulosConcluidos: number;   // Do Turso (status 'aprovado')
  capitulosEmGeracao: number;    // Status 'em_generacao'
  paginasGeradas: number;        // Total de páginas/blocos de conteúdo
  palavrasTotais: number;        // Soma de todas as palavras geradas
  ultimaAtualizacao: Date;
  estadoAtual: EstadoProducao;
}
```

## 3. Contratos de API (Backend FastAPI)

### 2.1 Endpoints de Briefing

| Método | Endpoint | Corpo da Requisição | Resposta Esperada |
|--------|----------|---------------------|-------------------|
| `POST` | `/api/briefing` | `BriefingData` | `{ success: true, data: BriefingData, operationId: string }` |
| `GET` | `/api/briefing/:id` | — | `{ success: true, data: BriefingData }` |
| `PUT` | `/api/briefing/:id` | `Partial<BriefingData>` | `{ success: true, data: BriefingData }` |

### 2.2 Endpoints de Blueprint

| Método | Endpoint | Corpo da Requisição | Resposta Esperada |
|--------|----------|---------------------|-------------------|
| `POST` | `/api/blueprint` | `BlueprintData` | `{ success: true, data: BlueprintData }` |
| `GET` | `/api/blueprint/:id` | — | `{ success: true, data: BlueprintData }` |
| `PUT` | `/api/blueprint/:id` | `Partial<BlueprintData>` | `{ success: true, data: BlueprintData, novaVersao: boolean }` |

### 2.3 Endpoints de Planejamento de Capítulo

| Método | Endpoint | Corpo da Requisição | Resposta Esperada |
|--------|----------|---------------------|-------------------|
| `POST` | `/api/planejamento/:capituloNumero` | `PlanejamentoCapitulo` | `{ success: true, data: PlanejamentoCapitulo }` |
| `GET` | `/api/planejamento/:capituloNumero` | — | `{ success: true, data: PlanejamentoCapitulo }` |

### 2.4 Endpoints de Geração

| Método | Endpoint | Corpo da Requisição | Resposta Esperada |
|--------|----------|---------------------|-------------------|
| `POST` | `/api/geracao/gerar-capitulo` | `{ capituloId: string, planejamento: PlanejamentoCapitulo, contextoAnterior?: string }` | `{ success: true, data: ConteudoGerado, operationId: string }` |
| `POST` | `/api/geracao/gerar-pagina` | `{ capituloId: string, secaoAnterior?: string }` | `{ success: true, data: ConteudoGerado }` |

### 2.5 Endpoints de Revisão

| Método | Endpoint | Corpo da Requisição | Resposta Esperada |
|--------|----------|---------------------|-------------------|
| `POST` | `/api/revisao/analisar` | `{ conteudoId: string, tipo: 'automatico' | 'manual' }` | `{ success: true, data: ResultadoRevisao }` |
| `POST` | `/api/revisao/aprovar` | `{ registroAprovacao: RegistroAprovacao }` | `{ success: true, data: RegistroAprovacao }` |

### 2.6 Endpoints de Progresso

| Método | Endpoint | Corpo da Requisição | Resposta Esperada |
|--------|----------|---------------------|-------------------|
| `GET` | `/api/producao/progresso/:livroId` | — | `{ success: true, data: ProgressoProducao }` |
| `POST` | `/api/produao/atualizar-estado` | `{ livroId: string, novoEstado: EstadoProducao }` | `{ success: true }` |

## 4. Exemplos de Solicitações (Requests)

### Exemplo 1: Criar Briefing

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

### Exemplo 2: Solicitar Geração de Capítulo

```json
POST /api/geracao/gerar-capitulo
{
  "capituloId": "cap-005",
  "planejamento": {
    "numero": 5,
    "titulo": "O Despertar dos Poderes",
    "objetivo": "O protagonista descobre e domina seus poderes pela primeira vez",
    "conteudoObrigatorio": ["cena de descoberta", "primeira prática de controle", "reação de mentores"],
    "referencias": ["Capítulo 3 - origem dos poderes", "Arquétodo do herói"],
    "argumentos": ["revelação dos poderes", "treinamento inicial", "primeiro conflito com o poder"],
    "conexaoAnterior": "No capítulo 4, o protagonista recebeu o amuleto que desencadeia os poderes",
    "transicaoProximo": "No capítulo 6, ele aprenderá a controlar os poderes em batalha"
  },
  "contextoAnterior": "No capítulo 4, o protagonista recebeu o amuleto que desencadeia os poderes. No capítulo 3, ele descobriu a profecia sobre o escolhido."
}
```

### Exemplo 3: Solicitar Análise de Revisão

```json
POST /api/revisao/analisar
{
  "conteudoId": "gen-005-cap5",
  "tipo": "automatico"
}
```

## 5. Padrões de Integração

### 5.1 Modelo de Resposta Padrão

Todos os endpoints devem retornar um contrato consistente:

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  metadata?: {
    fetchedAt: string;
    provider?: string;
    cache?: 'stale' | 'fresh';
  };
  isDemonstrative?: boolean;  // CRÍTICO: ORÁCULO
  sourceLabel?: string;        // 'Turso', 'IA', 'Demo'
}
```

### 5.2 Tratamento de Erros Padrão

| Código HTTP | Significado | Mensagem ao Usuário | Registrar Log |
|-------------|-------------|---------------------|---------------|
| `400` | Solicitação inválida | "Dados de entrada inválidos. Verifique o preenchimento." | ✅ Sim |
| `401` | Não autenticado | "Sessão expirada. Faça login novamente." | ✅ Sim |
| `403` | Sem permissão | "Você não tem permissão para esta operação." | ✅ Sim |
| `404` | Recurso não encontrado | "Capítulo/briefing não encontrado." | ✅ Sim |
| `422` | Entidade inválida | "Conteúdo não passou na validação. Verifique os problemas." | ✅ Sim |
| `500` | Erro interno | "Erro interno do servidor. Tente novamente." | ✅ Sim |
| `429` | Rate limit | "Limite de requisições excedido. Tente em instantes." | ✅ Sim |

### 5.3 Máscaras de Dados Sensíveis para Logs

Nunca logue os seguintes campos em formato bruto:

- `GEMINI_API_KEY` ou qualquer chave de API
- `conteudo` completo de `ConteudoGerado` em logs de performance
- `prompt` enviado à IA em logs de debug (use hash: `sha256(prompt)[:8]`)
- `userId` em logs acessíveis publicamente (hashear ou anonimizar)

Use máscaras obrigatórias:
```typescript
// Exemplo de máscara para logs
function maskApiKey(key: string): string {
  if (!key) return '';
  return key.substring(0, 4) + '****' + key.substring(key.length - 4);
}
```

---