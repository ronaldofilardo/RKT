import { logger } from './logger';

const SCHEMA_DRIFT_CODES = new Set(['P2021', 'P2022']);

interface PrismaKnownLikeError {
  code?: unknown;
  meta?: unknown;
  clientVersion?: unknown;
}

/**
 * Classifica erros Prisma de schema drift (`P2021` tabela ausente, `P2022` coluna ausente)
 * emitindo log estruturado apenas no servidor, sem vazar metadados na resposta HTTP.
 */
export function logPrismaSchemaDrift(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const candidate = error as PrismaKnownLikeError;
  if (typeof candidate.code !== 'string' || !SCHEMA_DRIFT_CODES.has(candidate.code)) {
    return false;
  }

  logger.error('[DB_SCHEMA_DRIFT]', {
    code: candidate.code,
    meta: candidate.meta ?? null,
    clientVersion: typeof candidate.clientVersion === 'string' ? candidate.clientVersion : undefined,
  });
  return true;
}
