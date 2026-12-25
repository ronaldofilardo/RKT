import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const mode = process.argv[2] ?? 'start';
const port = process.argv[3] ?? '3100';
const perfOrigins = [`http://127.0.0.1:${port}`, `http://localhost:${port}`].join(',');
const existingOrigins = process.env.ALLOWED_ORIGINS ? `${process.env.ALLOWED_ORIGINS},` : '';
const env = {
  ...process.env,
  NODE_ENV: 'production',
  DB_TARGET: 'test',
  ALLOWED_ORIGINS: `${existingOrigins}${perfOrigins}`,
};

if (mode === '--build') {
  const builder = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'build'],
    { stdio: 'inherit', env },
  );
  builder.on('exit', (code) => process.exit(code ?? 0));
} else {
  if (!existsSync('.next/BUILD_ID')) {
    console.error('[perf] Build de produção ausente (.next/BUILD_ID). Execute `pnpm build:perf` antes.');
    process.exit(1);
  }

  // `-H localhost` (e não 127.0.0.1): o Next monta `request.url` com `localhost`; se o bind
  // divergir, a rewrite de área (`/treinador` → `/dashboard`) vira proxy externo e entra em loop 307.
  const server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-H', 'localhost', '-p', port],
    { stdio: 'inherit', env },
  );

  const forward = (signal) => server.kill(signal);
  process.on('SIGINT', () => forward('SIGINT'));
  process.on('SIGTERM', () => forward('SIGTERM'));
  server.on('exit', (code) => process.exit(code ?? 0));
}
