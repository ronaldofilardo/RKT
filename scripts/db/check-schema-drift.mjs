/**
 * Gate de CI para detecção de Schema Drift incremental (sem reexecutar migrations de 2026):
 * 1. Reconstrói o schema do commit base no banco shadow (`SHADOW_DATABASE_URL`) via `db push`.
 * 2. Aplica as novas migrations adicionadas no diff (`prisma/migrations/*\/migration.sql`).
 * 3. Executa `prisma migrate diff --from-url ... --to-schema-datamodel prisma/schema.prisma --exit-code`.
 */
import { execSync, spawnSync } from 'node:child_process';
import { unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

function git(cmd) {
  return execSync(`git ${cmd}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function resolveBaseRef() {
  const prBase = process.env.GITHUB_BASE_REF?.trim();
  if (prBase) return git(`merge-base origin/${prBase} HEAD`);
  const before = process.env.GITHUB_EVENT_BEFORE?.trim();
  if (before && !/^0+$/.test(before)) return before;
  try {
    return git('rev-parse --verify HEAD~1');
  } catch {
    return null;
  }
}

function runPrisma(args, env) {
  const res = spawnSync('pnpm', ['exec', 'prisma', ...args], {
    stdio: 'inherit',
    env,
    shell: process.platform === 'win32',
  });
  if (res.error) throw res.error;
  if ((res.status ?? 1) !== 0) process.exit(res.status ?? 1);
}

function main() {
  const shadowUrl = process.env.SHADOW_DATABASE_URL?.trim();
  if (!shadowUrl) {
    console.log('[db:drift] SHADOW_DATABASE_URL não definida — pulando verificação de drift.');
    return;
  }

  const baseRef = resolveBaseRef();
  if (!baseRef) {
    console.log('[db:drift] Histórico insuficiente para comparação — pulando.');
    return;
  }

  const changed = git(`diff --name-only ${baseRef}..HEAD -- prisma/schema.prisma prisma/migrations`);
  if (!changed) {
    console.log('[db:drift] Sem alterações de schema/migrations no diff — ok.');
    return;
  }

  const addedMigrations = git(`diff --name-only --diff-filter=A ${baseRef}..HEAD -- prisma/migrations`)
    .split(/\r?\n/)
    .filter((file) => /migration\.sql$/.test(file))
    .sort();

  const tempSchema = join(tmpdir(), `rkt-base-schema-${process.pid}.prisma`);
  const shadowEnv = { ...process.env, DATABASE_URL: shadowUrl, DIRECT_URL: shadowUrl };

  try {
    writeFileSync(tempSchema, git(`show ${baseRef}:prisma/schema.prisma`), 'utf8');
    runPrisma(['db', 'push', '--schema', tempSchema, '--skip-generate', '--accept-data-loss'], shadowEnv);
    for (const file of addedMigrations) {
      console.log(`[db:drift] aplicando nova migration: ${file}`);
      runPrisma(['db', 'execute', '--file', file, '--schema', 'prisma/schema.prisma'], shadowEnv);
    }
    runPrisma(['migrate', 'diff', '--from-url', shadowUrl, '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], shadowEnv);
    console.log('[db:drift] ok — zero drift entre schema.prisma e novas migrations.');
  } finally {
    try { unlinkSync(tempSchema); } catch { /* ignora falha de limpeza */ }
  }
}

main();
