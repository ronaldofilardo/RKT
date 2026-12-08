/**
 * Gate de deploy em produção (Vercel + Neon): aplica migrations pendentes e
 * aborta o build se houver falha ou pendência. Em local/preview, não toca o banco.
 */
import { spawnSync } from 'node:child_process';
import { assertDbTarget, describeDbTarget, DbTargetError } from '../../src/lib/db/db-target';
import {
  shouldRunProductionMigrate,
  validateProductionDirectUrl,
} from '../../src/lib/db/db-direct-url.logic';

function runPrisma(args: string[], env: NodeJS.ProcessEnv): number {
  const result = spawnSync('prisma', args, {
    stdio: 'inherit',
    env,
    shell: process.platform === 'win32',
  });
  if (result.error) {
    console.error(`[db] falha ao executar "prisma ${args.join(' ')}": ${result.error.message}`);
    return 1;
  }
  return result.status ?? 1;
}

function main(): void {
  if (!shouldRunProductionMigrate(process.env)) {
    console.log('[db] deploy-migrate ignorado (ambiente não é produção de deploy)');
    return;
  }

  const target = assertDbTarget({ ...process.env, NODE_ENV: 'production' });
  const directUrl = validateProductionDirectUrl(process.env, target);
  console.log(`[db] deploy-migrate — aplicando migrations em ${describeDbTarget(target)}`);

  const childEnv: NodeJS.ProcessEnv = {
    ...process.env,
    NODE_ENV: 'production',
    DATABASE_URL: target.url,
    DIRECT_URL: directUrl,
  };

  if (runPrisma(['migrate', 'deploy'], childEnv) !== 0) {
    console.error('[db] ERRO: "prisma migrate deploy" falhou. Build abortado para evitar P2022.');
    process.exit(1);
  }

  if (runPrisma(['migrate', 'status'], childEnv) !== 0) {
    console.error('[db] ERRO: "prisma migrate status" ainda reporta pendência ou erro. Build abortado.');
    process.exit(1);
  }

  console.log('[db] deploy-migrate concluído — schema de produção sincronizado.');
}

try {
  main();
} catch (error) {
  if (error instanceof DbTargetError) {
    console.error(error.message);
  } else {
    console.error(error instanceof Error ? error.message : error);
  }
  process.exit(1);
}
