import { ApiResponse, apiRequest } from './apiClient';
import { BriefingData, BlueprintData, Capitulo, ConteudoGerado, ResultadoRevisao, ProblemaRevisao, ProgressoProducao, Obra, VersaoConteudo, HistoricoEditorial, IndiceData, IndiceCapitulo, CapituloBlueprint, PlanejamentoCapitulo, CenaPlanejada } from '../types/editorial';
import { tursoService } from './tursoService';

// ============================================================
// endpoints da API FastAPI para operações editoriais
// ============================================================

// Base URL da API - deve ser configurada via variável de ambiente VITE_API_BASE_URL
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Endpoints da API editorial
const ENDPOINTS = {
  BRIEFING: '/api/briefing',
  BLUEPRINT: '/api/blueprint',
  GERAR_CAPITULO: '/api/geracao/gerar-capitulo',
  ANALISAR_REVISAO: '/api/revisao/analisar',
  LISTA_OBREAS: '/api/obra/listar',
  OBTENER_OBRA: '/api/obra/:id',
  SALVAR_OBRA: '/api/obra',
  LISTA_CAPITULOS: '/api/obra/:obraId/capitulos',
  OBTENER_CAPITULO: '/api/obra/:obraId/capitulo/:capituloId',
  SALVAR_CAPITULO: '/api/obra/:obraId/capitulo',
  LISTA_VERISOES: '/api/obra/:obraId/versoes',
  OBTENER_VERSAO: '/api/obra/:obraId/versao/:versaoId',
  SALVAR_VERSAO: '/api/obra/:obraId/versao',
  LISTA_HISTORICO: '/api/obra/:obraId/historico',
  LISTA_REVISOES: '/api/revisao/listar',
  OBTENER_REVISAO: '/api/revisao/:id',
};

// ============================================================
// Serviço de Operações de Briefing
// ============================================================

/**
 * Envia um briefing para o backend FastAPI.
 * 
 * @briefing Dados do briefing a serem enviados
 * @returns Promise com a resposta da API
 */
export async function salvarBriefingAPI(briefing: BriefingData): Promise<ApiResponse<BriefingData>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada. Defina VITE_API_BASE_URL.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<BriefingData>(ENDPOINTS.BRIEFING, {
    method: 'POST',
    body: JSON.stringify(briefing),
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

/**
 * Obtém um briefing do backend.
 * 
 * @param briefingId ID do briefing a ser recuperado
 * @returns Promise com a resposta da API
 */
export async function obterBriefingAPI(briefingId: string): Promise<ApiResponse<BriefingData>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<BriefingData>(`${ENDPOINTS.BRIEFING}/${briefingId}`, {
    method: 'GET',
  });
}

// ============================================================
// Serviço de Operações de Blueprint
// ============================================================

/**
 * Envia um blueprint para o backend FastAPI.
 * 
 * @param blueprint Dados do blueprint a serem enviados
 * @returns Promise com a resposta da API
 */
export async function salvarBlueprintAPI(blueprint: BlueprintData): Promise<ApiResponse<BlueprintData>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<BlueprintData>(ENDPOINTS.BLUEPRINT, {
    method: 'POST',
    body: JSON.stringify(blueprint),
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

// ============================================================
// Serviço de Operações de Geração de Capítulo
// ============================================================

/**
 * Solicita a geração de um capítulo via IA.
 * 
 * @param briefingId ID do briefing que embasa a geração
 * @param planoDetalhado Plano detalhado do capítulo
 * @param modeloIA Nome do modelo de IA a ser utilizado (ex: 'gemini-1.5-flash')
 * @param temperatura Configuração de temperatura para a geração
 * @returns Promise com a resposta da API
 */
export async function gerarCapituloAPI(
  briefingId: string,
  planoDetalhado: string,
  modeloIA: string = 'gemini-1.5-flash',
  temperatura: number = 0.7
): Promise<ApiResponse<ConteudoGerado>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<ConteudoGerado>(ENDPOINTS.GERAR_CAPITULO, {
    method: 'POST',
    body: JSON.stringify({
      briefingId,
      planoDetalhado,
      modeloIA,
      temperatura,
    }),
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

// ============================================================
// Serviço de Operações de Revisão
// ============================================================

/**
 * Envia uma solicitação de análise de revisão para o backend.
 * 
 * @param conteudoId ID do conteúdo a ser revisado
 * @param capituloId ID do capítulo associado
 * @param observacoes Gerais observações sobre a revisão
 * @returns Promise com a resposta da API
 */
export async function analisarRevisaoAPI(
  conteudoId: string,
  capituloId: string,
  observacoes?: string
): Promise<ApiResponse<ResultadoRevisao>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<ResultadoRevisao>(ENDPOINTS.ANALISAR_REVISAO, {
    method: 'POST',
    body: JSON.stringify({
      conteudoId,
      capituloId,
      observacoes,
    }),
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

// ============================================================
// Serviço de Operações de Obras
// ============================================================

/**
 * Lista todas as obras disponíveis no backend.
 * 
 * @returns Promise com a lista de obras
 */
export async function listarObrasAPI(): Promise<ApiResponse<Obra[]>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<Obra[]>(ENDPOINTS.LISTA_OBREAS, {
    method: 'GET',
  });
}

/**
 * Obtém os detalhes de uma obra específica.
 * 
 * @param id ID da obra
 * @returns Promise com os detalhes da obra
 */
export async function obterObraAPI(id: string): Promise<ApiResponse<Obra>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<Obra>(ENDPOINTS.OBTER_OBRA.replace(':id', id), {
    method: 'GET',
  });
}

/**
 * Salva uma nova obra ou atualiza uma existente.
 * 
 * @param obra Dados da obra a serem salvos
 * @returns Promise com a resposta da API
 */
export async function salvarObraAPI(obra: Obra): Promise<ApiResponse<Obra>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<Obra>(ENDPOINTS.SALVAR_OBRA, {
    method: 'POST',
    body: JSON.stringify(obra),
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

// ============================================================
// Serviço de Operações de Capítulos
// ============================================================

/**
 * Lista todos os capítulos de uma obra.
 * 
 * @paramobraId ID da obra
 * @returns Promise com a lista de capítulos
 */
export async function listarCapitulosAPI(obraId: string): Promise<ApiResponse<Capitulo[]>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<Capitulo[]>(ENDPOINTS.LISTA_CAPITULOS.replace(':obraId', obraId), {
    method: 'GET',
  });
}

/**
 * Obtém um capítulo específico de uma obra.
 * 
 * @param obraId ID da obra
 * @param capituloId ID do capítulo
 * @returns Promise com os dados do capítulo
 */
export async function obterCapituloAPI(obraId: string, capituloId: string): Promise<ApiResponse<Capitulo>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<Capitulo>(ENDPOINTS.OBTENER_CAPITULO.replace(':obraId', obraId).replace(':capituloId', capituloId), {
    method: 'GET',
  });
}

/**
 * Salva um capítulo em uma obra.
 * 
 * @param obraId ID da obra
 * @param capitulo Dados do capítulo a serem salvos
 * @returns Promise com a resposta da API
 */
export async function salvarCapituloAPI(obraId: string, capitulo: Capitulo): Promise<ApiResponse<Capitulo>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<Capitulo>(ENDPOINTS.SALVAR_CAPITULO.replace(':obraId', obraId), {
    method: 'POST',
    body: JSON.stringify(capitulo),
    headers: {
      'Content-Type': 'application/json',
    },
  });
}

// ============================================================
// Serviço de Operações de Versões
// ============================================================

/**
 * Lista todas as versões de uma obra.
 * 
 * @param obraId ID da obra
 * @returns Promise com a lista de versões
 */
export async function listarVersoesAPI(obraId: string): Promise<ApiResponse<VersaoConteudo[]>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<VersaoConteudo[]>(ENDPOINTS.LISTA_VERISOES.replace(':obraId', obraId), {
    method: 'GET',
  });
}

/**
 * Obtém uma versão específica de uma obra.
 * 
 * @param obraId ID da obra
 * @param versaoId ID da versão
 * @returns Promise com os dados da versão
 */
export async function obterVersaoAPI(obraId: string, versaoId: string): Promise<ApiResponse<VersaoConteudo>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<VersaoConteudo>(ENDPOINTS.OBTENER_VERSAO.replace(':obraId', obraId).replace(':versaoId', versaoId), {
    method: 'GET',
  });
}

// ============================================================
// Serviço de Operações de Histórico/Historial
// ============================================================

/**
 * Lista todo o histórico editorial de uma obra.
 * 
 * @param obraId ID da obra
 * @returns Promise com o histórico editorial
 */
export async function listarHistoricoAPI(obraId: string): Promise<ApiResponse<HistoricoEditorial[]>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<HistoricoEditorial[]>(ENDPOINTS.LISTA_HISTORICO.replace(':obraId', obraId), {
    method: 'GET',
  });
}

// ============================================================
// Serviço de Operações de Revisões
// ============================================================

/**
 * Lista todas as revisões disponíveis.
 * 
 * @returns Promise com a lista de revisões
 */
export async function listarRevisoesAPI(): Promise<ApiResponse<ProblemaRevisao[]>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<ProblemaRevisao[]>(ENDPOINTS.LISTA_REVISOES, {
    method: 'GET',
  });
}

/**
 * Obtém os detalhes de uma revisão específica.
 * 
 * @param id ID da revisão
 * @returns Promise com os detalhes da revisão
 */
export async function obterRevisaoAPI(id: string): Promise<ApiResponse<ResultadoRevisao>> {
  if (!API_BASE_URL) {
    return {
      data: null,
      error: {
        code: 'API_NOT_CONFIGURED',
        message: 'API Base URL não configurada.',
        retryable: false,
      },
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo',
    };
  }

  return apiRequest<ResultadoRevisao>(ENDPOINTS.OBTENER_REVISAO.replace(':id', id), {
    method: 'GET',
  });
}

// Exporta todas as funções para uso no frontend
export type {
  BriefingData,
  BlueprintData,
  Capitulo,
  ConteudoGerado,
  ResultadoRevisao,
  ProblemaRevisao,
  ProgressoProducao,
  Obra,
  VersaoConteudo,
  HistoricoEditorial,
  IndiceData,
  IndiceCapitulo,
  CapituloBlueprint,
  PlanejamentoCapitulo,
  CenaPlanejada,
};

export type {
  ENDPOINTS,
};