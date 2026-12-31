import { ConflictError } from './errors';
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

/** Retorna o alvo normalizado (lowercase) de um erro Prisma `P2002`, ou `null` se não for `P2002`. */
export function getPrismaUniqueTarget(error: unknown): string | null {
  if (!error || typeof error !== 'object') return null;
  const candidate = error as PrismaKnownLikeError;
  if (candidate.code !== 'P2002') return null;
  const meta = candidate.meta && typeof candidate.meta === 'object'
    ? (candidate.meta as { target?: unknown })
    : null;
  if (Array.isArray(meta?.target)) {
    return meta.target.map(String).join(',').toLowerCase();
  }
  return typeof meta?.target === 'string' ? meta.target.toLowerCase() : '';
}

export function isPrismaUniqueConflict(error: unknown): boolean {
  return getPrismaUniqueTarget(error) !== null;
}

export function resolvePlayerUniqueConflict(error: unknown): ConflictError | null {
  const target = getPrismaUniqueTarget(error);
  if (target === null) return null;
  if (target.includes('cpf')) {
    return new ConflictError('Este CPF já está cadastrado para outro atleta.', { code: 'CPF_ALREADY_IN_USE' });
  }
  if (target.includes('nickname')) {
    return new ConflictError('Apelido já está em uso', { code: 'NICKNAME_TAKEN' });
  }
  return new ConflictError('Registro já existe ou conflita com dados existentes.', { code: 'CONFLICT' });
}
