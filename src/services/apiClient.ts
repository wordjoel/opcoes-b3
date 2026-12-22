export type { ApiResponse } from '../types/api';
import { ApiError, AuthSession, BackendConfig } from '../types/api';

const DEFAULT_CONFIG: BackendConfig = {
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  timeoutMs: 12000,
  mode: import.meta.env.VITE_API_BASE_URL ? 'api' : 'demonstrative',
};

let currentAuthSession: AuthSession = {
  status: 'unauthenticated',
};

let currentConfig: BackendConfig = { ...DEFAULT_CONFIG };

export function setApiClientConfig(partial: Partial<BackendConfig>): void {
  currentConfig = { ...currentConfig, ...partial };
}

export function getApiClientConfig(): BackendConfig {
  return { ...currentConfig };
}

export function setAuthSession(session: AuthSession): void {
  currentAuthSession = { ...session };
}

export function getAuthSession(): AuthSession {
  return { ...currentAuthSession };
}

/**
 * Cliente HTTP preparado para integração futura com FastAPI + Turso via Kilo Code.
 * Não inventa endpoints nem simula conexão real quando VITE_API_BASE_URL não está configurado.
 */
export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const fetchedAt = new Date().toISOString();

  if (!currentConfig.baseUrl || currentConfig.mode === 'demonstrative') {
    const err: ApiError = {
      code: 'BACKEND_NOT_CONFIGURED',
      message:
        'Backend FastAPI não configurado nesta sessão. O aplicativo está operando com dados demonstrativos locais.',
      retryable: false,
    };
    return {
      data: null,
      error: err,
      isDemonstrative: true,
      sourceLabel: 'Modo Demonstrativo Local',
      fetchedAt,
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), currentConfig.timeoutMs);

  try {
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    if (currentAuthSession.accessToken) {
      headers.set('Authorization', `Bearer ${currentAuthSession.accessToken}`);
    }

    const url = `${currentConfig.baseUrl.replace(/\/+$/, '')}${path}`;
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      return {
        data: null,
        error: {
          code: `HTTP_${response.status}`,
          message: `Falha na comunicação com o backend (${response.status}).`,
          statusCode: response.status,
          details: errorBody || response.statusText,
          retryable: response.status >= 500,
        },
        isDemonstrative: false,
        sourceLabel: currentConfig.baseUrl,
        fetchedAt,
      };
    }

    const payload = (await response.json()) as T;
    return {
      data: payload,
      error: null,
      isDemonstrative: false,
      sourceLabel: currentConfig.baseUrl,
      fetchedAt,
    };
  } catch (err) {
    clearTimeout(timer);
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      data: null,
      error: {
        code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
        message: isAbort
          ? 'Tempo limite excedido ao aguardar resposta do backend FastAPI.'
          : 'Não foi possível alcançar o servidor FastAPI configurado.',
        details: err instanceof Error ? err.message : String(err),
        retryable: true,
      },
      isDemonstrative: false,
      sourceLabel: currentConfig.baseUrl,
      fetchedAt,
    };
  }
}
