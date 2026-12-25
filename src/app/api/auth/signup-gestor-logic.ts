import { consumeRateLimitBucket } from '@/lib/db-ratelimit.logic';

const RATE_LIMIT_WINDOW_SECONDS = 60 * 60;
const MAX_ATTEMPTS_PER_WINDOW = 5;

/**
 * Rate limit compartilhado por IP para cadastro de gestor (PostgreSQL, sem Redis — V-22).
 */
export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; retryAfter?: number }> {
  if (process.env.DISABLE_SIGNUP_RATELIMIT === 'true') return { allowed: true };
  if (process.env.NODE_ENV === 'test' && process.env.ENABLE_SIGNUP_RATELIMIT !== 'true') {
    return { allowed: true };
  }
  if (process.env.NODE_ENV === 'development' && process.env.ENABLE_SIGNUP_RATELIMIT !== 'true') {
    return { allowed: true };
  }
  const result = await consumeRateLimitBucket({
    namespace: 'auth:signup-gestor',
    identifier: ip,
    maxAttempts: MAX_ATTEMPTS_PER_WINDOW,
    windowSeconds: RATE_LIMIT_WINDOW_SECONDS,
  });
  return result.allowed
    ? { allowed: true }
    : { allowed: false, retryAfter: result.retryAfter };
}

/** Gera slug único a partir do nome fantasia. */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

export async function resolveUniqueSlug(prisma: any, name: string): Promise<string> {
  const base = generateSlug(name);
  if (typeof prisma.trainingCenter.findMany === 'function') {
    const existing: Array<{ slug: string }> = await prisma.trainingCenter.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });
    const taken = new Set(existing.map((row) => row.slug));
    if (!taken.has(base)) return base;
    let counter = 1;
    while (taken.has(`${base}-${counter}`)) counter++;
    return `${base}-${counter}`;
  }
  let slug = base;
  let exists = await prisma.trainingCenter.findUnique({ where: { slug }, select: { id: true } });
  let counter = 1;
  while (exists) {
    slug = `${base}-${counter}`;
    exists = await prisma.trainingCenter.findUnique({ where: { slug }, select: { id: true } });
    counter++;
  }
  return slug;
}
