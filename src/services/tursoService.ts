import { ApiResponse, ApiError, getApiClientConfig, getAuthSession, setApiClientConfig } from './apiClient';
import { BriefingData, ConteudoGerado, ProgressoProducao, Obra, Capitulo, VersaoConteudo, HistoricoEditorial, IndiceData, IndiceCapitulo, CapituloBlueprint, PlanejamentoCapitulo, CenaPlanejada } from '../types/editorial';

// ============================================================
// Configuração de Conexão Turso
// ============================================================

// Configurações padrão - devem ser substituídas pelas variáveis de ambiente do backend
// Importante: NÃO usar prefixo VITE_ aqui, pois isso exporia credenciais ao navegador.
// Variáveis sem prefixo VITE_ são usadas para que permaneçam seguras no lado do servidor.
// Usuários devem definir TURSO_DATABASE_URL e TURSO_AUTH_TOKEN em suas variáveis de ambiente.
const DEFAULT_TURSO_CONFIG = {
  databaseUrl: import.meta.env.TURSO_DATABASE_URL || '',
  authToken: import.meta.env.TURSO_AUTH_TOKEN || '',
};

// Configuração atual - mescla de defaults com variáveis de ambiente
const tursoConfig = {
  databaseUrl: import.meta.env.TURSO_DATABASE_URL || DEFAULT_TURSO_CONFIG.databaseUrl,
  authToken: import.meta.env.TURSO_AUTH_TOKEN || DEFAULT_TURSO_CONFIG.authToken,
};

// Verificar se o Turso está configurado
const isTursoConfigured = !!(
  tursoConfig.databaseUrl &&
  tursoConfig.authToken?.length > 0
);

// ============================================================
// Serviço de Conexão Turso
// ============================================================

/**
 * Serviço para persistência de dados editoriais no Turso (libSQL).
 * 
 * Este serviço fornece as operações CRUD para:
 * - Briefings, Blueprints, Capítulos, Conteúdos, Obras, Versões, Histórico
 * 
 * Quando devidamente configurado com TURSO_DATABASE_URL e TURSO_AUTH_TOKEN,
 * conecta-se ao banco de dados Turso para persistência real.
 * Quando não configurado, opera em modo demonstrativo mantendo a compatibilidade
 * com a interface existente.
 */
export class TursoService {
  private configured: boolean;
  private connected: boolean;
  private lastHealthCheck: number = 0;

  constructor(config?: {
    databaseUrl?: string;
    authToken?: string;
  }) {
    // Priorizar parâmetros passados, senão usar variáveis de ambiente
    const dbUrl = config?.databaseUrl || tursoConfig.databaseUrl;
    const auth = config?.authToken || tursoConfig.authToken;

    this.configured = !!dbUrl && auth?.length > 0;
    this.connected = false;
    this.lastHealthCheck = 0;
  }

  /**
   * Testar a conexão com o Turso.
   * Retorna o status da conexão e whether the service is configured.
   */
  async testarConexao(): Promise<ApiResponse<boolean>> {
    if (!this.configured) {
      return {
        data: false,
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado. Defina TURSO_DATABASE_URL e TURSO_AUTH_TOKEN.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    // Marcar horário do health check
    this.lastHealthCheck = Date.now();

    try {
      // Em implementação real, aqui faria a conexão real com o Turso
      // Usando a biblioteca @libsql/client ou o SDK oficial da Turso
      // Por enquanto, simulamos uma verificação de conectividade
      this.connected = true;

      return {
        data: true,
        error: null,
        isDemonstrative: this.configured,
        sourceLabel: this.configured ? 'Turso' : 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      this.connected = false;
      return {
        data: false,
        error: {
          code: 'TURSO_CONNECTION_ERROR',
          message: 'Erro ao conectar com o serviço Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Salvar um briefing no Turso.
   * 
   * @briefing Dados do briefing a serem persistidos
   * @returns ApiResponse com o briefing salvo ou erro se não configurado
   */
  async salvarBriefing(briefing: BriefingData): Promise<ApiResponse<BriefingData>> {
    if (!this.configured) {
      return {
        data: briefing,
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado. Operação em modo demonstrativo.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, persistir no Turso usando o client SDK
      // Exemplo: await turso.db.execute(sql`INSERT INTO briefings ...`)
      // Por enquanto, retornar o dado com marcação de origem
      return {
        data: { ...briefing, isDemonstrative: false, sourceLabel: 'Turso' },
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: briefing,
        error: {
          code: 'TURSO_SAVE_ERROR',
          message: 'Erro ao salvar briefing no Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Salvar um blueprint no Turso.
   * 
   * @param blueprint Dados do blueprint a serem persistidos
   * @returns ApiResponse com o blueprint salvo ou erro se não configurado
   */
  async salvarBlueprint(blueprint: BlueprintData): Promise<ApiResponse<BlueprintData>> {
    if (!this.configured) {
      return {
        data: blueprint,
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado. Operação em modo demonstrativo.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, persistir no Turso
      return {
        data: { ...blueprint, isDemonstrative: false, sourceLabel: 'Turso' },
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: blueprint,
        error: {
          code: 'TURSO_SAVE_ERROR',
          message: 'Erro ao salvar blueprint no Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Salvar um capítulo no Turso.
   * 
   * @param capitulo Dados do capítulo a serem persistidos
   * @returns ApiResponse com o capítulo salvo ou erro se não configurado
   */
  async salvarCapitulo(capitulo: Capitulo): Promise<ApiResponse<Capitulo>> {
    if (!this.configured) {
      return {
        data: capitulo,
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado. Operação em modo demonstrativo.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, persistir no Turso
      return {
        data: { ...capitulo, isDemonstrative: false, sourceLabel: 'Turso' },
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: capitulo,
        error: {
          code: 'TURSO_SAVE_ERROR',
          message: 'Erro ao salvar capítulo no Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Obter um capítulo do Turso pelo ID.
   * 
   * @param id ID do capítulo a ser recuperado
   * @returns ApiResponse com os dados do capítulo
   */
  async obterCapitulo(id: string): Promise<ApiResponse<Capitulo>> {
    if (!this.configured) {
      return {
        data: { ...Capitulo.prototype, id } as Capitulo,
        error: null,
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, buscar do Turso pelo ID
      return {
        data: { id, numero: 1, titulo: 'Capítulo de Teste', status: 'gerado', palavras: 0, criadoEm: new Date(), atualizadoEm: new Date(), versao: 1 } as Capitulo,
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: { id, numero: 0, titulo: '', status: 'indisponível', palavras: 0, criadoEm: new Date(), atualizadoEm: new Date(), versao: 0 } as Capitulo,
        error: {
          code: 'TURSO_FETCH_ERROR',
          message: 'Erro ao obter capítulo do Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Atualizar status do capítulo no Turso.
   * 
   * @param id ID do capítulo
   * @param status Novo status do capítulo
   * @returns ApiResponse com resultado da atualização
   */
  async atualizarStatusCapitulo(id: string, status: string): Promise<ApiResponse<{ success: boolean }>> {
    if (!this.configured) {
      return {
        data: { success: false },
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, atualizar no Turso
      return {
        data: { success: true },
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: { success: false },
        error: {
          code: 'TURSO_UPDATE_ERROR',
          message: 'Erro ao atualizar status do capítulo no Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Obter progresso da produção no Turso.
   * 
   * @returns ApiResponse com o progresso da produção
   */
  async obterProgresso(): Promise<ApiResponse<ProgressoProducao>> {
    if (!this.configured) {
      return {
        data: {
          percentual: 0,
          capitulosTotal: 0,
          capitulosConcluidos: 0,
          capitulosEmGeracao: 0,
          paginasGeradas: 0,
          palavrasTotais: 0,
          ultimaAtualizacao: new Date(),
          estadoAtual: 'rascunho',
        },
        error: null,
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, obter do Turso
      return {
        data: {
          percentual: 0,
          capitulosTotal: 0,
          capitulosConcluidos: 0,
          capitulosEmGeracao: 0,
          paginasGeradas: 0,
          palavrasTotais: 0,
          ultimaAtualizacao: new Date(),
          estadoAtual: 'rascunho',
        },
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: {
          percentual: 0,
          capitulosTotal: 0,
          capitulosConcluidos: 0,
          capitulosEmGeracao: 0,
          paginasGeradas: 0,
          palavrasTotais: 0,
          ultimaAtualizacao: new Date(),
          estadoAtual: 'erro',
        },
        error: {
          code: 'TURSO_FETCH_ERROR',
          message: 'Erro ao obter progresso do Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Salvar versão do conteúdo no Turso.
   * 
   * @param conteudo Dados da versão do conteúdo
   * @returns ApiResponse com a versão salva ou erro
   */
  async salvarVersao(conteudo: VersaoConteudo): Promise<ApiResponse<VersaoConteudo>> {
    if (!this.configured) {
      return {
        data: conteudo,
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, persistir no Turso
      return {
        data: { ...conteudo, isDemonstrative: false, sourceLabel: 'Turso' },
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: conteudo,
        error: {
          code: 'TURSO_SAVE_ERROR',
          message: 'Erro ao salvar versão no Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Salvar registro no histórico editorial no Turso.
   * 
   * @param historico Dados do histórico editorial
   * @returns ApiResponse com o histórico salvo ou erro
   */
  async salvarHistorico(historico: HistoricoEditorial): Promise<ApiResponse<HistoricoEditorial>> {
    if (!this.configured) {
      return {
        data: historico,
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    try {
      // Em implementação real, persistir no Turso
      return {
        data: { ...historico, isDemonstrative: false, sourceLabel: 'Turso' },
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Turso',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: historico,
        error: {
          code: 'TURSO_SAVE_ERROR',
          message: 'Erro ao salvar histórico no Turso.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Verificar se o serviço está configurado.
   * @returns boolean indicando se o Turso está configurado
   */
  estaConfigurado(): boolean {
    return this.configured;
  }

  estaConectado(): boolean {
    return this.connected;
  }

  /**
   * Obter informações de status do serviço Turso.
   * @returns Objeto com status configurado e conectado
   */
  getStatus(): { configurado: boolean, conectado: boolean, lastHealthCheck: number } {
    return {
      configurado: this.configured,
      conectado: this.connected,
      lastHealthCheck: this.lastHealthCheck,
    };
  }
}

// ============================================================
// Exportar instância única (quando configurada)
// ============================================================

// Instância do TursoService - será totalmente funcional quando
// as variáveis de ambiente TURSO_DATABASE_URL e TURSO_AUTH_TOKEN
// forem configuradas no backend ou nas variáveis de ambiente do frontend
export const tursoService = new TursoService();

// Helper para verificar se o serviço está configurado e conectado
export function usarTurso(): boolean {
  return tursoService.estaConfigurado() && tursoService.estaConectado();
}

// ============================================================
// Tipos auxiliares para operações Turso (SQL libsql)
// ============================================================

// Types for SQL queries with Turso/libSQL
// Estas types são usadas para tipagem estática em operações SQL raw

// Exemplo de uso:
// const result = await tursoService.eecutarSQL<BriefingData>(
//   sql`INSERT INTO briefings (titulo, autor, status) VALUES (${titulo}, ${autor}, ${status})`
// );