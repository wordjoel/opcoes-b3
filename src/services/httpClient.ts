export interface ServiceResult<T> {
  ok: boolean;
  data: T | null;
  isDemo: boolean;
  sourceLabel: string;
  errorReason?: 'offline' | 'unconfigured' | 'network_error' | 'unauthorized';
  errorMessage?: string;
}

export async function fetchFromBackend<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit
): Promise<ServiceResult<T>> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return {
      ok: false,
      data: null,
      isDemo: false,
      sourceLabel: 'Sem conexão (Offline)',
      errorReason: 'offline',
      errorMessage: 'Sem conexão de rede. Cotações em tempo real pausadas para evitar dados defasados.',
    };
  }

  if (!baseUrl) {
    return {
      ok: false,
      data: null,
      isDemo: false,
      sourceLabel: 'Backend não configurado',
      errorReason: 'unconfigured',
      errorMessage: 'Endpoint de produção aguardando configuração de variável de ambiente no OpenCode.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);

  try {
    const url = `${baseUrl.replace(/\/$/, '')}${path}`;
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
      credentials: 'include',
    });

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        data: null,
        isDemo: false,
        sourceLabel: 'Autenticação necessária',
        errorReason: 'unauthorized',
        errorMessage: 'Sessão não autenticada no backend B3 Opções Pro.',
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        data: null,
        isDemo: false,
        sourceLabel: 'Erro de resposta',
        errorReason: 'network_error',
        errorMessage: `Backend retornou status ${response.status}.`,
      };
    }

    const json = (await response.json()) as T;
    return {
      ok: true,
      data: json,
      isDemo: false,
      sourceLabel: 'Backend B3 Opções Pro',
    };
  } catch (err) {
    return {
      ok: false,
      data: null,
      isDemo: false,
      sourceLabel: 'Falha de comunicação',
      errorReason: 'network_error',
      errorMessage: err instanceof Error ? err.message : 'Erro desconhecido na requisição.',
    };
  } finally {
    clearTimeout(timer);
  }
}
