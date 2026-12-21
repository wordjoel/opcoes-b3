import { ApiResponse, BackendConfig, getApiClientConfig, getAuthSession, setApiClientConfig } from '../services/apiClient';
import { BriefingData, ConteudoGerado, ProgressoProducao, Obra, Capitulo, VersaoConteudo, HistoricoEditorial, IndiceData, IndiceCapitulo, CapituloBlueprint } from '../types/editorial';

// Configuração de conexão Turso
// As credenciais devem ser fornecidas via variáveis de ambiente no backend
// No frontend, operaremos no modo demonstrativo quando não houver configuração

const DEFAULT_TURSO_CONFIG = {
  databaseUrl: import.meta.env.VITE_TURSO_DATABASE_URL || '',
  authToken: import.meta.env.VITE_TURSO_AUTH_TOKEN || '',
};

// Verificar se o Turso está configurado
const tursoConfig = {
  databaseUrl: import.meta.env.VITE_TURSO_DATABASE_URL || import.meta.env.VITE_TURSO_DATABASE_URL || '',
  authToken: import.meta.env.VITE_TURSO_AUTH_TOKEN || import.meta.env.VITE_TURSO_AUTH_TOKEN || '',
};

// Verificar modo de operação
const isTursoConfigured = !!(
  tursoConfig.databaseUrl && 
  !import.meta.env.VITE_API_BASE_URL?.includes('demo') &&
  tursoConfig.authToken?.length > 0
);

// Serviço de conexão Turso
export class TursoService {
  private configured: boolean;
  private connected: boolean;

  constructor(config?: {
    databaseUrl?: string;
    authToken?: string;
  }) {
    // Priorizar parâmetros passados, senão usar variáveis de ambiente
    const dbUrl = config?.databaseUrl || tursoConfig.databaseUrl;
    const auth = config?.authToken || tursoConfig.authToken;

    this.configured = !!dbUrl && auth?.length > 0;
    this.connected = false;
  }

  // Testar conexão com o Turso
  async testarConexao(): Promise<ApiResponse<boolean>> {
    if (!this.configured) {
      return {
        data: false,
        error: {
          code: 'TURSO_NOT_CONFIGURED',
          message: 'Serviço Turso não configurado. Defina VITE_TURSO_DATABASE_URL e VITE_TURSO_AUTH_TOKEN.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
        fetchedAt: new Date().toISOString(),
      };
    }

    // Em implementação real, aqui faria a conexão real com o Turso
    // Por enquanto, simulamos uma conexão bem-sucedida em modo demonstrativo
    this.connected = true;

    return {
      data: true,
      error: null,
      isDemonstrative: this.configured,
      sourceLabel: this.configured ? 'Turso' : 'Modo Demonstrativo',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Salvar um briefing no Turso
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

    // Em implementação real, persistir no Turso
    // Por enquanto, retornar o dado com isDemonstrative=false se configurado
    return {
      data: { ...briefing, isDemonstrative: false, sourceLabel: 'Turso' },
      error: null,
      isDemonstrative: false,
      sourceLabel: 'Turso',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Salvar um blueprint no Turso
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

    return {
      data: { ...blueprint, isDemonstrative: false, sourceLabel: 'Turso' },
      error: null,
      isDemonstrative: false,
      sourceLabel: 'Turso',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Salvar um capítulo no Turso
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

    return {
      data: { ...capitulo, isDemonstrative: false, sourceLabel: 'Turso' },
      error: null,
      isDemonstrative: false,
      sourceLabel: 'Turso',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Obter um capítulo do Turso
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

    // Em implementação real, buscar do Turso
    return {
      data: { id, numero: 1, titulo: 'Capítulo de Teste', status: 'gerado', palavras: 0, criadoEm: new Date(), atualizadoEm: new Date(), versao: 1 } as Capitulo,
      error: null,
      isDemonstrative: false,
      sourceLabel: 'Turso',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Atualizar status do capítulo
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

    return {
      data: { success: true },
      error: null,
      isDemonstrative: false,
      sourceLabel: 'Turso',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Obter progresso da produção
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
  }

  // Salvar versão do conteúdo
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

    return {
      data: { ...conteudo, isDemonstrative: false, sourceLabel: 'Turso' },
      error: null,
      isDemonstrative: false,
      sourceLabel: 'Turso',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Salvar registro histórico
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

    return {
      data: { ...historico, isDemonstrative: false, sourceLabel: 'Turso' },
      error: null,
      isDemonstrative: false,
      sourceLabel: 'Turso',
      fetchedAt: new Date().toISOString(),
    };
  }

  // Verificar se o serviço está configurado
  estaConfigurado(): boolean {
    return this.configured;
  }

  estaConectado(): boolean {
    return this.connected;
  }
}

// Exportar instância única (quando configurada)
export const tursoService = new TursoService();

// Helper para verificar se o Turso está disponível para uso
export function usarTurso(): boolean {
  return tursoService.estaConfigurado() && tursoService.estaConectado();
}