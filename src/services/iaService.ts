import { ApiResponse, apiRequest } from './apiClient';

// ============================================================
// Configuração de Provedores de IA
// ============================================================

// Chave da API do Gemini (ou outro provedor) - deve ser configurada via variável de ambiente
// Importante: NÃO usar prefixo VITE_ aqui, pois isso exporia a chave ao navegador.
// Configure via import.meta.env.GEMINI_API_KEY (não exposto ao browser em produção).
const GEMINI_API_KEY = import.meta.env.GEMINI_API_KEY || '';

// Base URL da API do Gemini
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// ============================================================
// Configurações de Modelo
// ============================================================

// Configurações padrão para os modelos de IA
const MODEL_CONFIGS = {
  gemini15Flash: {
    name: 'gemini-1.5-flash',
    maxTokens: 8192,
    temperaturaPadrao: 0.7,
    topP: 1,
    frequenciaPenalty: 0,
    presencePenalty: 0,
  },
  gemini15Pro: {
    name: 'gemini-1.5-pro',
    maxTokens: 8192,
    temperaturaPadrao: 0.7,
    topP: 1,
    frequenciaPenalty: 0,
    presencePenalty: 0,
  },
};

// ============================================================
// Helper: Formata prompt para o provedor de IA
// ============================================================

/**
 * Formata um prompt estruturado para o provedor de IA,
 * incluindo contexto, instruções e restrições.
 */
function formatarPrompt(
  contexto: string,
  instrucao: string,
  restricoes?: string[],
  exemplos?: string[]
): string {
  let prompt = `Contexto: ${contexto}\n\n`;

  prompt += `Instrução principal: ${instrucao}\n\n`;

  if (restricoes && restricoes.length > 0) {
    prompt += `Restrições:\n`;
    restricoes.forEach((restricao, indice) => {
      prompt += `${indice + 1}. ${restricao}\n`;
    });
    prompt += '\n';
  }

  if (exemplos && exemplos.length > 0) {
    prompt += `Exemplos:\n`;
    exemplos.forEach((exemplo, indice) => {
      prompt += `${indice + 1}. ${exemplo}\n`;
    });
  }

  prompt += `\nPor favor, responda de forma clara, estruturada e adequada ao contexto fornecido.`;

  return prompt;
}

// ============================================================
// Serviço de Integração com Provedores de IA
// ============================================================

/**
 * Serviço para integração com provedores de IA (Google Gemini, OpenAI, etc.).
 * 
 * Este serviço fornece métodos para:
 * - Geração de conteúdo (briefings, capítulos, etc.)
 * - Revisão e edição de textos
 * - Análise de dados e concepção de ideias
 * - Tradução e localização
 */
export class IAService {
  private apiKey: string;
  private modeloPadrao: string;

  constructor(apiKey?: string, modelo?: string) {
    this.apiKey = apiKey || GEMINI_API_KEY;
    this.modeloPadrao = MODEL_CONFIGS.gemini15Flash.name;
  }

  /**
   * Verifica se o serviço de IA está configurado com uma chave de API válida.
   * @returns boolean indicando se o serviço está pronto para uso
   */
  estaConfigurado(): boolean {
    return !!this.apiKey && this.apiKey.length > 0;
  }

  /**
   * Gera conteúdo baseado em um prompt e contexto fornecidos.
   * 
   * @param contexto Contexto da geração (ex: descrição do briefing, tema, objetivo)
   * @param instrucao Instrução principal para a IA
   * @param restricoes Restrições opcionais (formato: array de strings)
   * @param exemplos Exemplos opcionais (formato: array de strings)
   * @param modelo Modelo de IA a ser utilizado (opcional, usa o padrão se não especificado)
   * @returns Promise com o conteúdo gerado ou erro
   */
  async gerarConteudo(
    contexto: string,
    instrucao: string,
    restricoes?: string[],
    exemplos?: string[],
    modelo?: string
  ): Promise<ApiResponse<string>> {
    if (!this.estaConfigurado()) {
      return {
        data: null,
        error: {
          code: 'IA_NOT_CONFIGURED',
          message: 'Serviço de IA não configurado. Chave de API não fornecida.',
          retryable: false,
        },
        isDemonstrative: true,
        sourceLabel: 'Modo Demonstrativo',
      };
    }

    try {
      const prompt = formatarPrompt(contexto, instrucao, restricoes, exemplos);
      const modeloUsado = modelo || this.modeloPadrao;
      const url = `${GEMINI_API_BASE}/${modeloUsado}:generateContent?key=${this.apiKey}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
          generationConfig: {
            temperature: MODEL_CONFIGS[this.modeloPadrao.name]?.temperaturaPadrao ?? 0.7,
            maxOutputTokens: MODEL_CONFIGS[this.modeloPadrao.name]?.maxTokens ?? 8192,
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        return {
          data: null,
          error: {
            code: 'IA_API_ERROR',
            message: `Erro na comunicação com o provedor de IA. Status: ${response.status}`,
            details: errorText,
            retryable: response.status >= 500,
          },
          isDemonstrative: true,
          sourceLabel: 'Provedor IA',
        };
      }

      const result = await response.json();

      // Extrai o conteúdo gerado da resposta do Gemini
      const conteudo = result.candidates[0]?.content?.parts[0]?.text || '';

      return {
        data: conteudo,
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Provedor IA',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: null,
        error: {
          code: 'IA_NETWORK_ERROR',
          message: 'Erro de rede ao comunicar com o provedor de IA.',
          retryable: true,
          details: err instanceof Error ? err.message : String(err),
        },
        isDemonstrative: true,
        sourceLabel: 'Provedor IA',
      };
    }
  }

  /**
   * Gera um briefing completo baseado em um tema e objetivo.
   * 
   * @param tema Tema do briefing
   * @param objetivo Objetivo do briefing
   * @param publicoPúblico Público-alvo do briefing
   * @param restricoes Restrições opcionais
   * @returns Promise com o briefing gerado
   */
  async gerarBriefing(
    tema: string,
    objetivo: string,
    publicoPúblico?: string,
    restricoes?: string[]
  ): Promise<ApiResponse<BriefingData>> {
    const contexto = `Tema: ${tema}. Objetivo: ${objeto}. Público: ${publicoPúblico || 'Não definido'}`;

    const instrucao = `Crie um briefing estruturado para ${tema} com objetivo ${objetivo}. ` +
      `Inclua: título, autor, gênero, público-alvo, tom, referências, premissa, objetivo detalhado, ` +
      `número estimado de capítulos e extensão pretendida. Formatá como JSON com os campos ` +
      `id, titulo, autor, genero, publico, tom, referencias, premissa, objetivo, ` +
      `capitulosEstimados e extensaoPretendida.`;

    const resultado = await this.gerarConteudo(contexto, instrucao, restricoes);

    if (!resultado.data) {
      return resultado;
    }

    try {
      // Tenta fazer parse do JSON gerado
      const dados = JSON.parse(resultado.data) as BriefingData;
      return {
        data: dados,
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Provedor IA',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      // Se não conseguir fazer parse, retorna o texto cru
      return {
        data: resultado.data as unknown as BriefingData,
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Provedor IA',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Gera um capítulo de livro com base em um blueprint e contexto.
   * 
   * @param briefingId ID do briefing que embasa o capítulo
   * @param conceitoCentral Conceito central do capítulo
   * @param teseDaObra Tese ou tese principal da obra
   * @param sinopse Sinopse do capítulo
   * @param estruturaGeral Estrutura geral do capítulo (índice, tópicos)
   * @param restricoes Restrições opcionais
   * @returns Promise com o conteúdo do capítulo gerado
   */
  async gerarCapitulo(
    briefingId: string,
    conceitoCentral: string,
    teseDaObra?: string,
    sinopse?: string,
    estruturaGeral?: string,
    restricoes?: string[]
  ): Promise<ApiResponse<ConteudoGerado>> {
    const contexto = `Briefing ID: ${briefingId}. ` +
      `Conceito central: ${conceitoCentral}. ` +
      `Tese da obra: ${teseDaObra || 'Não definida'}. ` +
      `Sinopse: ${sinopse || 'Não fornecida'}`;

    const instrucao = `Crie um capítulo de livro baseado no briefing ID ${briefingId}. ` +
      `Conceito central: ${conceitoCentral}. ` +
      (teseDaObra ? `Tese da obra: ${teseDaObra}. ` : '') +
      (sinopse ? `Sinopse: ${sinopse}. ` : '') +
      (estruturaGeral ? `Estrutura geral: ${estruturaGeral}. ` : '') +
      `Desenvolva o capítulo com boa narrativa, mantendo coerência com o briefing. ` +
      `Formate o retorno como JSON com os campos: id, capituloId, numeroCapitulo, titulo, conteudo, ` +
      `numeroPagina, numeroCena, palavras, modeloIA, promptHash, fidelidadeAoBriefing.`;

    const resultado = await this.gerarConteudo(contexto, instrucao, restricoes);

    if (!resultado.data) {
      return resultado;
    }

    try {
      const dados = JSON.parse(resultado.data) as ConteudoGerado;
      return {
        data: dados,
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Provedor IA',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: resultado.data as unknown as ConteudoGerado,
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Provedor IA',
        fetchedAt: new Date().toISOString(),
      };
    }
  }

  /**
   * Analisa um texto em busca de problemas de coerência, repetição, clareza e fidelidade.
   * 
   * @param texto Texto a ser analisado
   * @param restricoes Restrições opcionais de análise
   * @returns Promise com a análise de problemas encontrados
   */
  async analisarTexto(
    texto: string,
    restricoes?: string[]
  ): Promise<ApiResponse<ProblemaRevisao[]>> {
    const contexto = `Texto a ser analisado com ${texto.length} caracteres.`;

    const instrucao = `Analise o seguinte texto em busca de problemas de: ` +
      `coerência, repetição, clareza, fidelidade ao tema e qualidade literária. ` +
      `Identifique problemas do tipo: coerencia, repeticao, contradicao, clareza, literaria, fidelidade. ` +
      `Para cada problema encontrado, informe o tipo, a descrição do problema e uma sugestão de correção. ` +
      `Retorne o resultado em formato JSON com o array problemas contendo: tipo, descricao, sugereencia e gravidade. ` +
      `Gravidade pode ser: leve, moderada ou severa. ` +
      `Se não houver problemas, retorne um array vazio.`;

    const resultado = await this.gerarConteudo(contexto, instrucao, restricoes);

    if (!resultado.data) {
      return resultado;
    }

    try {
      const dados = JSON.parse(resultado.data) as ProblemaRevisao[];
      return {
        data: dados,
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Provedor IA',
        fetchedAt: new Date().toISOString(),
      };
    } catch (err) {
      return {
        data: [] as ProblemaRevisao[],
        error: null,
        isDemonstrative: false,
        sourceLabel: 'Provedor IA',
        fetchedAt: new Date().toISOString(),
      };
    }
  }
}

// Exporta a instância singleton para uso no frontend
export const iaService = new IAService();

// Exporta tipos para uso no frontend
export type { IAService };