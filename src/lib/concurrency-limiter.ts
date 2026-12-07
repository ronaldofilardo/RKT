/**
 * Limitador de concorrência simples em memória.
 * Para produção com múltiplas instâncias, usar Redis (ex: `ioredis` + sliding window).
 */
interface ConcurrencyEntry {
  count: number;
  updatedAt: number;
}

const concurrencyStore = new Map<string, ConcurrencyEntry>();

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

function cleanupExpiredEntries(now: number, windowMs: number): void {
  if (concurrencyStore.size <= 10_000) return;
  const cutoff = now - windowMs;
  for (const [k, v] of concurrencyStore.entries()) {
    if (v.updatedAt < cutoff) concurrencyStore.delete(k);
  }
}

export async function checkConcurrencyLimit(
  key: string,
  endpoint: string,
): Promise<{ allowed: boolean; retryAfter?: number; current: number }> {
  const limit = getConcurrencyLimit(endpoint);
  const windowMs = getConcurrencyWindowMs();
  const now = Date.now();
  const storeKey = `${endpoint}:${key}`;

  cleanupExpiredEntries(now, windowMs);

  const entry = concurrencyStore.get(storeKey);
  if (!entry) {
    concurrencyStore.set(storeKey, { count: 1, updatedAt: now });
    return { allowed: true, current: 1 };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfter: Math.ceil(windowMs / 1000), current: entry.count };
  }

  const nextCount = entry.count + 1;
  concurrencyStore.set(storeKey, { count: nextCount, updatedAt: now });
  return { allowed: true, current: nextCount };
}

export function releaseConcurrencySlot(key: string, endpoint: string): void {
  const storeKey = `${endpoint}:${key}`;
  const entry = concurrencyStore.get(storeKey);
  if (!entry) return;
  if (entry.count <= 1) {
    concurrencyStore.delete(storeKey);
    return;
  }
  concurrencyStore.set(storeKey, { count: entry.count - 1, updatedAt: entry.updatedAt });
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
