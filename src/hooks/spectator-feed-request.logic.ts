import { buildSpectatorFeedUrl } from './spectator-feed-url.logic';

export const SPECTATOR_FEED_TIMEOUT_MS = 15_000;

export interface FetchSpectatorFeedResult {
  status: number;
  ok: boolean;
  data?: Record<string, unknown>;
}

/**
 * Executa uma leitura do feed com `AbortController` e timeout de 15 s.
 * O `externalSignal` permite cancelar a requisição quando o efeito do hook limpa.
 */
export async function fetchSpectatorFeedOnce(
  matchId: string,
  rev: string,
  externalSignal?: AbortSignal,
  timeoutMs = SPECTATOR_FEED_TIMEOUT_MS,
): Promise<FetchSpectatorFeedResult> {
  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(buildSpectatorFeedUrl(matchId, rev), {
      headers: { 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });
    if (res.status === 403 || res.status === 404) return { status: res.status, ok: false };
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as Record<string, unknown>;
    return { status: res.status, ok: true, data };
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }
}

export function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError';
}
