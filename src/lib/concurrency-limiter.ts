/**
 * Limitador de concorrência simples em memória.
 * Para produção com múltiplas instâncias, usar Redis (ex: `ioredis` + sliding window).
 */
const concurrencyStore = new Map<string, number>();

export function getConcurrencyLimit(endpoint: string): number {
  const limits: Record<string, number> = {
    'POST:/api/matches/[id]/point': 50,
    'GET:/api/matches/[id]/events': 20,
  };
  return limits[endpoint] ?? 100;
}

export function getConcurrencyWindowMs(): number {
  return 60_000; // 1 minuto
}

export async function checkConcurrencyLimit(
  key: string,
  endpoint: string,
): Promise<{ allowed: boolean; retryAfter?: number; current: number }> {
  const limit = getConcurrencyLimit(endpoint);
  const windowMs = getConcurrencyWindowMs();
  const now = Date.now();
  const storeKey = `${endpoint}:${key}`;
  const entry = concurrencyStore.get(storeKey);

  if (!entry) {
    concurrencyStore.set(storeKey, 1);
    return { allowed: true, current: 1 };
  }

  // Cleanup old entries periodically
  if (concurrencyStore.size > 10_000) {
    const cutoff = now - windowMs;
    for (const [k, v] of concurrencyStore.entries()) {
      if (v < cutoff) concurrencyStore.delete(k);
    }
  }

  if (entry >= limit) {
    return { allowed: false, retryAfter: Math.ceil(windowMs / 1000), current: entry };
  }

  concurrencyStore.set(storeKey, entry + 1);
  return { allowed: true, current: entry + 1 };
}

export function releaseConcurrencySlot(key: string, endpoint: string): void {
  const storeKey = `${endpoint}:${key}`;
  const entry = concurrencyStore.get(storeKey);
  if (entry && entry > 0) {
    concurrencyStore.set(storeKey, entry - 1);
  }
}

export function withConcurrencyLimit<T>(
  endpoint: string,
  key: string,
  handler: () => Promise<T>,
): Promise<T> {
  return checkConcurrencyLimit(key, endpoint).then((result) => {
    if (!result.allowed) {
      throw new Error(`CONCURRENCY_LIMIT:${result.retryAfter}`);
    }
    return handler().finally(() => releaseConcurrencySlot(key, endpoint));
  });
}