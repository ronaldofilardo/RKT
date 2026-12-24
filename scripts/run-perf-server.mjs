import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const mode = process.argv[2] ?? 'start';
const port = process.argv[3] ?? '3100';
const env = { ...process.env, NODE_ENV: 'production', DB_TARGET: 'test' };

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

  const server = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-H', '127.0.0.1', '-p', port],
    { stdio: 'inherit', env },
  );

  const forward = (signal) => server.kill(signal);
  process.on('SIGINT', () => forward('SIGINT'));
  process.on('SIGTERM', () => forward('SIGTERM'));
  server.on('exit', (code) => process.exit(code ?? 0));
}
