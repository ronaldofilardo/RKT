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

for (const route of PUBLIC_ROUTES) {
  test(`${route.path} carrega em mobile (Pixel 5) + Slow 4G sem overflow e com CLS baixo`, async ({ page, context }) => {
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

    await page.goto(route.path, { waitUntil: 'load' });
    await expect(page.getByText(route.label).first()).toBeVisible();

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
  });
}
