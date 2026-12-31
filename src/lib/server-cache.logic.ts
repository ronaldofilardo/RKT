import { revalidateTag, unstable_cache } from 'next/cache';

export interface ServerCacheOptions {
  revalidate: number;
  tags: string[];
}

/**
 * Wrapper fino para `unstable_cache` que faz bypass automático em ambiente de teste
 * (Jest roda fora do contexto de requisição do Next.js).
 */
export function cachedQuery<TArgs extends unknown[], TResult>(
  fn: (...args: TArgs) => Promise<TResult>,
  keyParts: string[],
  options: ServerCacheOptions,
): (...args: TArgs) => Promise<TResult> {
  if (process.env.NODE_ENV === 'test') {
    return fn;
  }
  return unstable_cache(fn, keyParts, options);
}

/**
 * Invalida uma tag de cache do Next.js sem quebrar testes ou scripts fora de request context.
 */
export function safeRevalidateTag(tag: string): void {
  if (process.env.NODE_ENV === 'test') return;
  try {
    revalidateTag(tag);
  } catch {
    // Fora de contexto de request/server do Next.js (ex.: scripts CLI).
  }
}
