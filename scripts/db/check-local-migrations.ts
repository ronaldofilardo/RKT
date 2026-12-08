/**
 * Verifica migrations pendentes no banco local (`racket_mvp`).
 * Com `--warn-only`, apenas alerta sem bloquear o `pnpm dev`.
 */
import { spawnSync } from 'node:child_process';

const warnOnly = process.argv.includes('--warn-only');

const result = spawnSync('prisma', ['migrate', 'status'], {
  encoding: 'utf8',
  env: process.env,
  shell: process.platform === 'win32',
});

const output = `${result.stdout ?? ''}\n${result.stderr ?? ''}`;
const hasPending = /have not yet been applied|Following migration\(s\) have not yet been applied/i.test(output);

if (result.status === 0) {
  console.log('[db] migrations locais sincronizadas.');
  process.exit(0);
}

if (hasPending) {
  console.warn('[db] AVISO: existem migrations pendentes no banco local.');
  console.warn('[db] Rode: pnpm db:migrate:deploy');
} else {
  console.warn('[db] AVISO: não foi possível verificar o status das migrations locais.');
}

if (!warnOnly) {
  if (output.trim()) console.error(output.trim());
  process.exit(result.status ?? 1);
}
process.exit(0);
