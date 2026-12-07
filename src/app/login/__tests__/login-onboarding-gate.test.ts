/**
 * @jest-environment jsdom
 */
import { processLoginSuccess } from '../login-success.logic';
import * as jwtClient from '@/lib/jwt-client';
import type { LoginResponse } from '@/lib/auth-client-login';
import { markOnboarded, markOnboardedSession } from '@/lib/onboarding';

jest.mock('@/lib/jwt-client');
jest.mock('@/lib/auth-client', () => ({
  writeToSessionOnly: jest.fn(),
}));

describe('gate de onboarding no login', () => {
  const push = jest.fn();
  const baseResponse: LoginResponse = {
    accessToken: 'mock-token',
    user: { id: 'u1', name: 'User 1', email: 'u1@test.com', role: 'ATLETA', mustChangePassword: false },
  };

  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    push.mockClear();
    (jwtClient.decodeJwtPayload as jest.Mock).mockResolvedValue({
      sub: 'u1', role: 'ATLETA', ax: 'ATLETA', ars: ['ATLETA'],
    });
  });

  it('envia o primeiro acesso (onboardedAt: null) para /onboarding', async () => {
    await processLoginSuccess(
      { ...baseResponse, user: { ...baseResponse.user, onboardedAt: null } },
      new URLSearchParams(),
      push,
    );
    expect(push).toHaveBeenCalledWith('/onboarding?next=%2Fatleta&perfil=ATLETA');
  });

  it('vai direto ao destino quando user.onboardedAt está preenchido no servidor', async () => {
    await processLoginSuccess(
      { ...baseResponse, user: { ...baseResponse.user, onboardedAt: '2026-12-07T10:00:00Z' } },
      new URLSearchParams(),
      push,
    );
    expect(push).toHaveBeenCalledWith('/atleta');
  });

  it('vai direto ao destino quando pulou na sessão atual', async () => {
    markOnboardedSession('u1');
    await processLoginSuccess(
      { ...baseResponse, user: { ...baseResponse.user, onboardedAt: null } },
      new URLSearchParams(),
      push,
    );
    expect(push).toHaveBeenCalledWith('/atleta');
  });

  it('usa cache local quando onboardedAt é indefinido (fallback legado)', async () => {
    markOnboarded('u1');
    await processLoginSuccess(baseResponse, new URLSearchParams(), push);
    expect(push).toHaveBeenCalledWith('/atleta');
  });

  it('não aplica onboarding a perfis sem conteúdo (ADMIN)', async () => {
    (jwtClient.decodeJwtPayload as jest.Mock).mockResolvedValue({
      sub: 'admin', role: 'ADMIN', ax: 'ADMIN', ars: ['ADMIN'],
    });
    await processLoginSuccess(
      { ...baseResponse, user: { ...baseResponse.user, id: 'admin', role: 'ADMIN' } },
      new URLSearchParams(),
      push,
    );
    expect(push).toHaveBeenCalledWith('/admin');
  });
});
