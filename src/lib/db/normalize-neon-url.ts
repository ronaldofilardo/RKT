import { NEON_HOST_SUFFIX } from './db-target';

/**
 * Normaliza URL do pooler Neon (`-pooler`) para compatibilidade com Prisma 5.17+
 * em ambiente serverless: remove `channel_binding` e garante `pgbouncer=true`,
 * `connect_timeout=15` e `connection_limit >= 5` (evita deadlock em `$transaction`).
 */
export function normalizeNeonPoolerUrl(rawUrl: string): string {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return rawUrl;
  }

  const host = parsed.hostname.toLowerCase();
  if (!host.endsWith(NEON_HOST_SUFFIX) || !host.includes('-pooler')) {
    return rawUrl;
  }

  parsed.searchParams.delete('channel_binding');
  if (!parsed.searchParams.has('pgbouncer')) parsed.searchParams.set('pgbouncer', 'true');
  if (!parsed.searchParams.has('connect_timeout')) parsed.searchParams.set('connect_timeout', '15');

  const rawLimit = Number(parsed.searchParams.get('connection_limit'));
  if (!Number.isFinite(rawLimit) || rawLimit <= 1) {
    parsed.searchParams.set('connection_limit', '5');
  }

  return parsed.toString();
}
