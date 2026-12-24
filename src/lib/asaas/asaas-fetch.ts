import { getAsaasBaseUrl, getAsaasApiKey } from './asaas-config';

const ASAAS_TIMEOUT_MS = 10_000;

function isRetryableStatus(status: number): boolean {
  return status >= 500 || status === 429;
}

export async function asaasFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${getAsaasBaseUrl()}${path}`;
  const method = (init?.method ?? 'GET').toUpperCase();
  const maxAttempts = method === 'GET' ? 2 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        signal: init?.signal ?? AbortSignal.timeout(ASAAS_TIMEOUT_MS),
        headers: {
          'Content-Type': 'application/json',
          access_token: getAsaasApiKey(),
          ...(init?.headers ?? {}),
        },
        cache: 'no-store',
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (attempt < maxAttempts && isRetryableStatus(res.status)) continue;
        const errorMsg =
          Array.isArray((data as any)?.errors) && (data as any).errors[0]?.description
            ? (data as any).errors[0].description
            : `Erro ${res.status} ao comunicar com a API do Asaas.`;
        throw new Error(errorMsg);
      }

      return data as T;
    } catch (err) {
      if (attempt < maxAttempts && err instanceof Error && err.name !== 'AbortError') continue;
      throw err;
    }
  }
  throw new Error('Falha inesperada ao comunicar com a API do Asaas.');
}
