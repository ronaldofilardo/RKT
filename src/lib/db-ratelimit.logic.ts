import { prisma } from '@/lib/prisma';
import { hashIdentifier } from '@/lib/hash-ip';

export interface RateLimitBucketInput {
  namespace: string;
  identifier: string;
  maxAttempts: number;
  windowSeconds: number;
  nowMs?: number;
}

export interface RateLimitBucketResult {
  allowed: boolean;
  count: number;
  retryAfter: number;
}

/**
 * Rate limiter compartilhado em PostgreSQL (V-22, sem Redis).
 * Usa UPSERT atômico em `rate_limit_buckets` (1 roundtrip, seguro entre instâncias serverless).
 */
export async function consumeRateLimitBucket(
  input: RateLimitBucketInput,
): Promise<RateLimitBucketResult> {
  const nowMs = input.nowMs ?? Date.now();
  const windowMs = input.windowSeconds * 1000;
  const windowStartMs = Math.floor(nowMs / windowMs) * windowMs;
  const windowStart = new Date(windowStartMs);
  const expiresAt = new Date(windowStartMs + windowMs);
  const key = `${input.namespace}:${hashIdentifier(input.identifier)}`;
  const retryAfter = Math.max(Math.ceil((expiresAt.getTime() - nowMs) / 1000), 1);

  const rows = await prisma.$queryRaw<Array<{ count: number | bigint }>>`
    INSERT INTO rate_limit_buckets (key, window_start, count, expires_at)
    VALUES (${key}, ${windowStart}, 1, ${expiresAt})
    ON CONFLICT (key, window_start)
    DO UPDATE SET count = rate_limit_buckets.count + 1
    RETURNING count
  `;

  if (Math.random() < 0.02) {
    void prisma.$executeRaw`DELETE FROM rate_limit_buckets WHERE expires_at < ${new Date(nowMs)}`.catch(() => {});
  }

  const count = Number(rows[0]?.count ?? 1);
  return {
    allowed: count <= input.maxAttempts,
    count,
    retryAfter,
  };
}
