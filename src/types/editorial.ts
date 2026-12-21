export interface BriefingData {
  id: string;
  titulo: string;
  autor: string;
  genero: string;
  publico: string;
  tom: string;
  referencias: string[];
  premissa: string;
  objetivo: string;
  capitulosEstimados: number;
  extensaoPretendida: number;
  restricoes: string[];
  criadoEm: Date;
  atualizadoEm: Date;
  status: 'rascunho' | 'concluido' | 'em_diagnostico';
  isDemonstrative?: boolean;
  sourceLabel?: string;
}

export interface BlueprintData {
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
  versao: number;
  isDemonstrative?: boolean;
  sourceLabel?: string;
}

export interface IndiceData {
  capitulos: IndiceCapitulo[];
}

export interface IndiceCapitulo {
  numero: number;
  titulo: string;
  subtitulo?: string;
  objetivo: string;
  subSeções?: string[];
  estimativaPalavras: number;
}

export interface CapituloBlueprint {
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
  isDemonstrative?: boolean;
}

export interface PlanejamentoCapitulo {
  numero: number;
  titulo: string;
  objetivo: string;
  conteudoObrigatorio: string[];
  referencias: string[];
  argumentos: string[];
  conexaoAnterior?: string;
  transicaoProximo?: string;
  estimativaPalavras: number;
  cenas?: CenaPlanejada[];
}

export interface CenaPlanejada {
  titulo: string;
  objetivo: string;
  duracaoEstimadaPalavras?: number;
}

export interface ConteudoGerado {
  id: string;
  capituloId: string;
  numeroCapitulo: number;
  titulo: string;
  conteudo: string;
  numeroPagina?: number;
  numeroCena?: number;
  palavras: number;
  geradoEm: Date;
  modeloIA?: string;
  promptHash?: string;
  fidelidadeAoBriefing?: number;
  conectividade?: 'continuada' | 'quebrada' | 'nova_linha';
  isDemonstrative?: boolean;
  sourceLabel?: string;
}

export interface ResultadoRevisao {
  id: string;
  conteudoId: string;
  capituloId: string;
  aprovado: boolean;
  problemas: Array<ProblemaRevisao>;
  observacoesGerais?: string;
  status: 'aprovado' | 'revisar' | 'rejeitar';
  revisadoEm: Date;
  revisadoPor: string;
}

export interface ProblemaRevisao {
  tipo: 'coerencia' | 'repeticao' | 'contradicao' | 'clareza' | 'literaria' | 'fidelidade';
  descricao: string;
  trechoAfectado?: string;
  sugerencia?: string;
  gravidade: 'leve' | 'moderada' | 'severa';
}

export interface RegistroAprovacao {
  capituloId: string;
  conteudoId: string;
  aprovadoEm: Date;
  aprovadoPor: string;
  versaoCapitulo: number;
  observacoes?: string;
  impediuSubstituicaoSilenciosa: boolean;
}

export interface ProgressoProducao {
  percentual: number;
  capitulosTotal: number;
  capitulosConcluidos: number;
  capitulosEmGeracao: number;
  paginasGeradas: number;
  palavrasTotais: number;
  ultimaAtualizacao: Date;
  estadoAtual: 'rascunho' | 'briefing_concluido' | 'blueprint_concluido' | 'aguardando_generacao' | 'em_generacao' | 'parcialmente_gerado' | 'aguardando_revisao' | 'parcialmente_aprovado' | 'concluido' | 'falha_recuperavel';
}

export interface Obra {
  id: string;
  titulo: string;
  autor: string;
  genero: string;
  status: 'rascunho' | 'em_andamento' | 'pronto_para_revisao' | 'publicado';
  capaUrl?: string;
  criadoEm: Date;
  atualizadoEm: Date;
}

export interface Capitulo {
  id: string;
  obraId: string;
  numero: number;
  titulo: string;
  conteudo?: string;
  status: 'rascunho' | 'gerado' | 'aprovado';
  palavras: number;
  criadoEm: Date;
  atualizadoEm: Date;
  versao: number;
  isDemonstrative?: boolean;
  sourceLabel?: string;
}

export interface VersaoConteudo {
  id: string;
  capituloId: string;
  versao: number;
  conteudoAnterior?: string;
  novoConteudo: string;
  alteradoEm: Date;
  alteradoPor: string;
  observacoes?: string;
}

export interface HistoricoEditorial {
  id: string;
  obraId: string;
  capituloId?: string;
  versaoAnteriorId?: string;
  acao: 'criado' | 'atualizado' | 'aprovado' | 'revisado' | 'gerado';
  dadosAnteriores?: any;
  novosDados: any;
  alteradoEm: Date;
  alteradoPor: string;
}