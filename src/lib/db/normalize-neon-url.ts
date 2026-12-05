import { NEON_HOST_SUFFIX } from './db-target';

/**
 * Normaliza URL do pooler Neon (`-pooler`) para compatibilidade com Prisma 5.22
 * em ambiente serverless: remove `channel_binding` e aplica `pgbouncer=true`,
 * `connect_timeout=15` e `connection_limit=1` quando ausentes.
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
  if (!parsed.searchParams.has('connection_limit')) parsed.searchParams.set('connection_limit', '1');

  return parsed.toString();
}
