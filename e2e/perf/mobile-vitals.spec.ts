import { test, expect } from '@playwright/test';

/** Perfil aproximado Slow 4G mobile (latência 150 ms, 1.6 Mbps down, 750 Kbps up). */
const SLOW_4G_PROFILE = {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
};

const PUBLIC_ROUTES = [
  { path: '/login', label: /entrar/i },
  { path: '/signup', label: /criar conta|cadastrar|continuar|começar/i },
  { path: '/termos', label: /termos/i },
  { path: '/privacidade', label: /privacidade/i },
] as const;

const PERF_EMAIL = process.env.PERF_TEST_EMAIL;
const PERF_PASSWORD = process.env.PERF_TEST_PASSWORD;
const PERF_SCORING_MATCH_ID = process.env.PERF_SCORING_MATCH_ID;

async function measureRoute(
  page: import('@playwright/test').Page,
  context: import('@playwright/test').BrowserContext,
  path: string,
  label: RegExp,
) {
  await page.addInitScript(() => {
    const state = { cls: 0 };
    (window as unknown as { __perfState: typeof state }).__perfState = state;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<PerformanceEntry & { value?: number; hadRecentInput?: boolean }>) {
        if (!entry.hadRecentInput) state.cls += entry.value ?? 0;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.emulateNetworkConditions', SLOW_4G_PROFILE);

  await page.goto(path, { waitUntil: 'load' });
  await expect(page.getByText(label).first(), `Rota: ${path} | URL final: ${page.url()}`).toBeVisible();

  const metrics = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    const perfState = (window as unknown as { __perfState?: { cls: number } }).__perfState;
    return {
      hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      cls: perfState?.cls ?? 0,
      loadEventMs: Math.round(nav?.loadEventEnd ?? 0),
    };
  });

  expect(metrics.hasHorizontalOverflow).toBe(false);
  expect(metrics.cls).toBeLessThanOrEqual(0.1);
  expect(metrics.loadEventMs).toBeGreaterThan(0);
  expect(metrics.loadEventMs).toBeLessThanOrEqual(15_000);
}

async function loginForPerf(
  page: import('@playwright/test').Page,
  context: import('@playwright/test').BrowserContext,
  baseURL = 'http://localhost:3100',
) {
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

for (const route of PUBLIC_ROUTES) {
  test(`${route.path} carrega em mobile (Pixel 5) + Slow 4G sem overflow e com CLS baixo`, async ({ page, context }) => {
    await measureRoute(page, context, route.path, route.label);
  });
}

test('/dashboard autenticado carrega em mobile (Pixel 5) + Slow 4G sem overflow e com CLS baixo', async ({ page, context, baseURL }) => {
  test.skip(!PERF_EMAIL || !PERF_PASSWORD, 'Defina PERF_TEST_EMAIL e PERF_TEST_PASSWORD para medir rotas autenticadas.');
  await loginForPerf(page, context, baseURL);
  await measureRoute(page, context, '/dashboard', /partidas|painel|ao vivo/i);
});

test('/match/[id]/scoring autenticado carrega em mobile (Pixel 5) + Slow 4G sem overflow e com CLS baixo', async ({ page, context, baseURL }) => {
  test.skip(
    !PERF_EMAIL || !PERF_PASSWORD || !PERF_SCORING_MATCH_ID,
    'Defina PERF_TEST_EMAIL, PERF_TEST_PASSWORD e PERF_SCORING_MATCH_ID para medir /scoring.',
  );
  await loginForPerf(page, context, baseURL);
  await measureRoute(page, context, `/match/${PERF_SCORING_MATCH_ID}/scoring`, /placar|saque|ponto/i);
});
