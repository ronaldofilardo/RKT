/**
 * Validação da DIRECT_URL de produção (Vercel + Neon) — R-40 & P-01.
 */
import { DbTargetError, type DbTarget } from './db-target';
import { isNeonHost, parseDatabaseUrl } from './db-target.parse';

export function shouldRunProductionMigrate(env: NodeJS.ProcessEnv = process.env): boolean {
  const vercelEnv = env.VERCEL_ENV?.trim();
  if (vercelEnv) return vercelEnv === 'production';
  return env.APP_ENV?.trim() === 'production';
}

export function readDirectUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.DIRECT_URL?.trim() || env.POSTGRES_URL_NON_POOLING?.trim();
  if (!raw) {
    throw new DbTargetError(
      'MISSING_DATABASE_URL',
      '[db] DIRECT_URL (ou POSTGRES_URL_NON_POOLING) é obrigatória em produção para executar migrations.',
    );
  }
  return raw;
}

export function validateProductionDirectUrl(
  env: NodeJS.ProcessEnv,
  primaryTarget: DbTarget,
): string {
  const directUrl = readDirectUrl(env);
  const { host, database } = parseDatabaseUrl(directUrl);

  if (!isNeonHost(host)) {
    throw new DbTargetError(
      'PROD_TARGET_MUST_BE_NEON',
      `[db] BLOQUEADO: DIRECT_URL de produção exige host ".neon.tech", recebido "${host}".`,
    );
  }

  if (host.includes('-pooler')) {
    throw new DbTargetError(
      'INVALID_DATABASE_URL',
      `[db] BLOQUEADO: DIRECT_URL não pode usar host "-pooler" ("${host}"). Use a conexão direta do Neon.`,
    );
  }

  if (database !== primaryTarget.database) {
    throw new DbTargetError(
      'PROD_TARGET_WRONG_DATABASE',
      `[db] BLOQUEADO: DIRECT_URL aponta para "${database}", diferente de DATABASE_URL ("${primaryTarget.database}").`,
    );
  }

  return directUrl;
}
