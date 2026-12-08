/**
 * Gate estático de higiene de migrations (R-10):
 * 1. Se `prisma/schema.prisma` sofrer alteração estrutural, exige nova migration em `prisma/migrations/`.
 * 2. Bloqueia DDL destrutivo (`DROP TABLE`, `DROP COLUMN`, `TRUNCATE`) sem anotação `-- expand-contract:` ou `-- destructive-approved:`.
 */
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

function git(cmd) {
  return execSync(`git ${cmd}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

function resolveDiffRange() {
  const baseRef = process.env.GITHUB_BASE_REF?.trim();
  if (baseRef) return `origin/${baseRef}...HEAD`;
  const before = process.env.GITHUB_EVENT_BEFORE?.trim();
  if (before && !/^0+$/.test(before)) return `${before}..HEAD`;
  try {
    git('rev-parse --verify HEAD~1');
    return 'HEAD~1..HEAD';
  } catch {
    return null;
  }
}

function hasStructuralSchemaDiff(diffText) {
  return diffText.split(/\r?\n/).some((line) => {
    if (!/^[+-]/.test(line) || /^\+\+\+|^---/.test(line)) return false;
    const body = line.slice(1).trim();
    return body.length > 0 && !body.startsWith('//');
  });
}

function listAddedMigrations(range) {
  const fromCommit = range ? git(`diff --name-status --diff-filter=A ${range} -- prisma/migrations`) : '';
  const fromLocal = process.env.CI ? '' : git('status --porcelain -- prisma/migrations');
  const lines = `${fromCommit}\n${fromLocal}`.split(/\r?\n/).filter(Boolean);
  return lines
    .map((line) => line.replace(/^[A?\s]+\t?/, '').trim())
    .filter((file) => /migration\.sql$/.test(file));
}

function main() {
  if (process.env.ALLOW_SCHEMA_ONLY === 'true') {
    console.log('[db:hygiene] ALLOW_SCHEMA_ONLY=true — verificação ignorada.');
    return;
  }

  const range = resolveDiffRange();
  const schemaDiff = range
    ? git(`diff -U0 ${range} -- prisma/schema.prisma`)
    : '';
  const localDiff = process.env.CI ? '' : git('diff -U0 HEAD -- prisma/schema.prisma');
  const schemaChanged = hasStructuralSchemaDiff(`${schemaDiff}\n${localDiff}`);
  const addedMigrations = [...new Set(listAddedMigrations(range))];

  if (schemaChanged && addedMigrations.length === 0) {
    console.error('[db:hygiene] ERRO: prisma/schema.prisma foi alterado sem nova migration em prisma/migrations/.');
    console.error('Gere uma migration aditiva em prisma/migrations/<timestamp>_<nome>/migration.sql antes de commitar.');
    process.exit(1);
  }

  for (const file of addedMigrations) {
    const sql = readFileSync(file, 'utf8');
    const hasDestructive = /\b(DROP\s+TABLE|DROP\s+COLUMN|TRUNCATE)\b/i.test(sql);
    const hasApproval = /--\s*(expand-contract|destructive-approved):/i.test(sql);
    if (hasDestructive && !hasApproval) {
      console.error(`[db:hygiene] ERRO: DDL destrutivo em ${file} sem comentário "-- expand-contract:" ou "-- destructive-approved:" (R-10).`);
      process.exit(1);
    }
  }

  console.log(`[db:hygiene] ok — schemaChanged=${schemaChanged}, novasMigrations=${addedMigrations.length}.`);
}

main();
