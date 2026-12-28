import { test } from '@playwright/test';
import { measureRoute } from './mobile-vitals.helpers';

const PUBLIC_ROUTES = [
  { path: '/login', label: /entrar/i },
  { path: '/signup', label: /criar conta|cadastrar|continuar|começar/i },
  { path: '/termos', label: /termos/i },
  { path: '/privacidade', label: /privacidade/i },
] as const;

for (const route of PUBLIC_ROUTES) {
  test(`${route.path} carrega em mobile (Pixel 5) + Slow 4G sem overflow e com CLS baixo`, async ({ page, context }) => {
    await measureRoute(page, context, route.path, route.label);
  });
}
