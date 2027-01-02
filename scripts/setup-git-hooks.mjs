import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

if (process.env.CI || process.env.VERCEL || !existsSync('.git')) {
  process.exit(0);
}

try {
  execFileSync('git', ['config', 'core.hooksPath', '.githooks'], { stdio: 'ignore' });
} catch {
  // Best-effort: never block pnpm install if git is unavailable or read-only.
}
