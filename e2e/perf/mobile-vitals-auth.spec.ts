import { test, expect, type BrowserContext, type Page } from '@playwright/test';
import { measureRoute } from './mobile-vitals.helpers';

const PERF_EMAIL = process.env.PERF_TEST_EMAIL;
const PERF_PASSWORD = process.env.PERF_TEST_PASSWORD;
const PERF_SCORING_MATCH_ID = process.env.PERF_SCORING_MATCH_ID;

async function loginForPerf(page: Page, context: BrowserContext, baseURL = 'http://localhost:3100') {
  expect(PERF_EMAIL && PERF_PASSWORD, 'Defina PERF_TEST_EMAIL e PERF_TEST_PASSWORD para medir rotas autenticadas.').toBeTruthy();

  const loginRes = await page.request.post('/api/auth/login', {
    headers: { Origin: baseURL },
    data: { identifier: PERF_EMAIL, password: PERF_PASSWORD },
  });
  expect(loginRes.ok(), `Login falhou (${loginRes.status()}): ${await loginRes.text()}`).toBe(true);
  const match = loginRes.headersArray().find((h) => h.name.toLowerCase() === 'set-cookie' && h.value.startsWith('rkt_access_token='));
  const token = match?.value.split(';')[0].slice('rkt_access_token='.length);
  expect(token, 'Set-Cookie rkt_access_token ausente na resposta de login').toBeTruthy();

  const { hostname } = new URL(baseURL);
  await context.clearCookies();
  await context.addCookies([
    { name: 'rkt_access_token', value: token!, domain: hostname, path: '/', httpOnly: true, sameSite: 'Lax', secure: false },
  ]);

  const meRes = await page.request.get('/api/auth/me');
  expect(meRes.ok(), `Sessão inválida em /api/auth/me (${meRes.status()}): ${await meRes.text()}`).toBe(true);
}

test('/dashboard autenticado carrega em mobile (Pixel 5) + Slow 4G sem overflow e com CLS baixo', async ({ page, context, baseURL }) => {
  await loginForPerf(page, context, baseURL);
  await measureRoute(page, context, '/dashboard', /partidas|painel|ao vivo/i);
});

test('/match/[id]/scoring autenticado carrega em mobile (Pixel 5) + Slow 4G sem overflow e com CLS baixo', async ({ page, context, baseURL }) => {
  expect(PERF_SCORING_MATCH_ID, 'Defina PERF_SCORING_MATCH_ID para medir /scoring.').toBeTruthy();
  await loginForPerf(page, context, baseURL);
  await measureRoute(page, context, `/match/${PERF_SCORING_MATCH_ID}/scoring`, /placar|saque|ponto/i);
});
