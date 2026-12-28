import { request, APIRequestContext } from '@playwright/test';

export interface TestUser {
  email: string;
  password: string;
  name: string;
  role: string;
}

export const USERS = {
  athlete1: { email: 'play@email.com', password: '12345678', name: 'Jogador Atleta', role: 'ANNOTATOR' },
  athlete2: { email: 'player2@email.com', password: '12345678', name: 'Segundo Jogador', role: 'ANNOTATOR' },
  coach: { email: 'coach@email.com', password: '12345678', name: 'Técnico', role: 'ANNOTATOR' },
  admin: { email: 'admin@email.com', password: '12345678', name: 'Administrador', role: 'ADMIN' },
} as const;

export type UserRole = keyof typeof USERS;

let cachedTokens: Partial<Record<UserRole, string>> = {};
let cachedIds: Partial<Record<UserRole, string>> = {};
import type { Page } from '@playwright/test';

// A API valida Origem em mutações (CSRF). Clientes que não são browser precisam
// enviar o header explicitamente — com host igual ao destino.
const API_BASE = 'http://127.0.0.1:3000';
const ORIGIN_HEADERS = { Origin: API_BASE };

export async function loginAs(role: UserRole): Promise<{ token: string; userId: string; api: APIRequestContext }> {
  if (cachedTokens[role] && cachedIds[role]) {
    const api = await request.newContext({ baseURL: API_BASE, extraHTTPHeaders: ORIGIN_HEADERS });
    return { token: cachedTokens[role]!, userId: cachedIds[role]!, api };
  }

  const user = USERS[role];
  const api = await request.newContext({ baseURL: API_BASE, extraHTTPHeaders: ORIGIN_HEADERS });

  const res = await api.post('/api/auth/login', {
    data: { identifier: user.email, password: user.password },
  });

  if (!res.ok()) {
    const body = await res.text();
    throw new Error(`Login failed for ${user.email}: ${res.status()} ${body}`);
  }

  const body = await res.json();
  const state = await api.storageState();
  const cookieToken = state.cookies.find((c) => c.name === 'rkt_access_token')?.value;
  const setCookieHeader = res
    .headersArray()
    .find((h) => h.name.toLowerCase() === 'set-cookie' && h.value.startsWith('rkt_access_token='))?.value;
  const headerToken = setCookieHeader?.split(';')[0]?.slice('rkt_access_token='.length);
  const accessToken = body.accessToken ?? cookieToken ?? headerToken;

  if (!accessToken) {
    throw new Error(`Login succeeded for ${user.email} but no rkt_access_token cookie or accessToken was returned`);
  }

  cachedTokens[role] = accessToken;
  cachedIds[role] = body.user.id;

  return { token: accessToken, userId: body.user.id, api };
}

export async function setBrowserAuth(
  page: Page,
  user: { token: string; userId?: string; role?: string; dismissTours?: boolean }
): Promise<void> {
  const role = user.role ?? 'ANNOTATOR';
  const dismissTours = user.dismissTours !== false;
  await page.context().addCookies([
    { name: 'access_token', value: user.token, url: 'http://localhost:3000' },
    { name: 'rkt_access_token', value: user.token, url: 'http://localhost:3000' },
    { name: 'user_role', value: role, url: 'http://localhost:3000' },
    { name: 'access_token', value: user.token, url: 'http://127.0.0.1:3000' },
    { name: 'rkt_access_token', value: user.token, url: 'http://127.0.0.1:3000' },
    { name: 'user_role', value: role, url: 'http://127.0.0.1:3000' },
  ]);
  await page.goto('/login');
  await page.evaluate((u) => {
    sessionStorage.setItem('access_token', u.token);
    if (u.userId) sessionStorage.setItem('user_id', u.userId);
    sessionStorage.setItem('user_role', u.role);
    localStorage.setItem('access_token', u.token);
    if (u.userId) localStorage.setItem('user_id', u.userId);
    localStorage.setItem('user_role', u.role);
    if (u.dismissTours && u.userId) {
      for (const area of ['ATLETA', 'TREINADOR_AVULSO', 'TREINADOR_CLUBE', 'GESTOR', 'RESPONSAVEL', 'ANOTADOR']) {
        localStorage.setItem(`rkt_tour_dismissed_${area}_${u.userId}`, '1');
      }
    }
  }, { ...user, role, dismissTours });
}

export function clearCache() {
  cachedTokens = {};
  cachedIds = {};
}

