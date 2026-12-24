import { defineConfig, devices } from '@playwright/test';

const PERF_PORT = 3100;
const PERF_URL = `http://127.0.0.1:${PERF_PORT}`;

/**
 * Config isolada para medir performance mobile e rede lenta contra build de produção.
 * Mantém `playwright.config.ts` (testes de API/fluxos em `next dev`) intacto.
 * Premissa P-01: executa sempre com `DB_TARGET=test` (nunca produção).
 */
export default defineConfig({
  testDir: './e2e/perf',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  timeout: 120_000,
  reporter: [['list']],
  webServer: {
    command: `tsx scripts/db/preflight.ts --mode=test -- node scripts/run-perf-server.mjs --start ${PERF_PORT}`,
    url: `${PERF_URL}/login`,
    reuseExistingServer: false,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
  use: {
    baseURL: PERF_URL,
    trace: 'off',
  },
  projects: [
    {
      name: 'mobile-prod-perf',
      use: {
        ...devices['Pixel 5'],
      },
    },
  ],
});
