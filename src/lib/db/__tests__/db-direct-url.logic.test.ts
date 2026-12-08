import { shouldRunProductionMigrate, validateProductionDirectUrl } from '../db-direct-url.logic';
import type { DbTarget } from '../db-target';

const PRIMARY_TARGET: DbTarget = {
  env: 'production',
  url: 'postgresql://user:pass@ep-demo-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require',
  host: 'ep-demo-pooler.sa-east-1.aws.neon.tech',
  database: 'neondb',
};

describe('shouldRunProductionMigrate', () => {
  it.each([
    [{ VERCEL_ENV: 'production' }, true],
    [{ VERCEL_ENV: 'preview', APP_ENV: 'production' }, false],
    [{ VERCEL_ENV: 'development', APP_ENV: 'production' }, false],
    [{ APP_ENV: 'production' }, true],
    [{ NODE_ENV: 'production' }, false],
  ])('retorna %p para env %j', (env, expected) => {
    expect(shouldRunProductionMigrate(env as NodeJS.ProcessEnv)).toBe(expected);
  });
});

describe('validateProductionDirectUrl', () => {
  it('aceita DIRECT_URL direta do Neon com mesmo banco', () => {
    const direct = 'postgresql://user:pass@ep-demo.sa-east-1.aws.neon.tech/neondb?sslmode=require';
    expect(validateProductionDirectUrl({ DIRECT_URL: direct }, PRIMARY_TARGET)).toBe(direct);
  });

  it('aceita fallback POSTGRES_URL_NON_POOLING quando DIRECT_URL ausente', () => {
    const direct = 'postgresql://user:pass@ep-demo.sa-east-1.aws.neon.tech/neondb?sslmode=require';
    expect(validateProductionDirectUrl({ POSTGRES_URL_NON_POOLING: direct }, PRIMARY_TARGET)).toBe(direct);
  });

  it.each([
    [{}, 'MISSING_DATABASE_URL'],
    [{ DIRECT_URL: 'postgresql://user:pass@ep-demo-pooler.sa-east-1.aws.neon.tech/neondb' }, 'INVALID_DATABASE_URL'],
    [{ DIRECT_URL: 'postgresql://user:pass@localhost:5432/neondb' }, 'PROD_TARGET_MUST_BE_NEON'],
    [{ DIRECT_URL: 'postgresql://user:pass@ep-demo.sa-east-1.aws.neon.tech/otherdb' }, 'PROD_TARGET_WRONG_DATABASE'],
  ])('rejeita configuração inválida %j com código %s', (env, code) => {
    expect(() => validateProductionDirectUrl(env as NodeJS.ProcessEnv, PRIMARY_TARGET)).toThrow(
      expect.objectContaining({ code }),
    );
  });
});
