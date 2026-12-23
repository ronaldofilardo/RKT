/**
 * @jest-environment jsdom
 */
import { processLoginSuccess } from '../login-success.logic';
import {
  markAreaTourDismissed,
  markAreaTourSkippedSession,
} from '@/lib/onboarding-tour-flags';

function makeLoginResponse(overrides: Record<string, unknown> = {}) {
  return {
    token: 'tok',
    user: { id: 'u-1', name: 'Ana', role: 'ATLETA', mustChangePassword: false, onboardedAt: null },
    activeArea: 'ATLETA',
    availableAreas: [{ code: 'ATLETA', label: 'Atleta', prefix: '/atleta', home: '/atleta' }],
    ...overrides,
  } as any;
}

describe('gate de onboarding no login', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  it('envia para /onboarding mesmo com onboardedAt preenchido enquanto não marcar não ver mais', async () => {
    const push = jest.fn();
    await processLoginSuccess(
      makeLoginResponse({
        user: { id: 'u-1', name: 'Ana', role: 'ATLETA', mustChangePassword: false, onboardedAt: '2026-12-07T00:00:00Z' },
      }),
      new URLSearchParams(),
      push,
    );
    expect(push).toHaveBeenCalledWith('/onboarding?next=%2Fatleta&perfil=ATLETA');
  });

  it('vai direto ao destino quando pulou aquela área na sessão atual', async () => {
    markAreaTourSkippedSession('u-1', 'ATLETA');
    const push = jest.fn();
    await processLoginSuccess(makeLoginResponse(), new URLSearchParams(), push);
    expect(push).toHaveBeenCalledWith('/atleta');
  });

  it('vai direto ao destino quando marcou não mostrar novamente para aquela área', async () => {
    markAreaTourDismissed('u-1', 'ATLETA');
    const push = jest.fn();
    await processLoginSuccess(makeLoginResponse(), new URLSearchParams(), push);
    expect(push).toHaveBeenCalledWith('/atleta');
  });

  it('nunca abre onboarding para ADMIN ou SUPORTE', async () => {
    const pushAdmin = jest.fn();
    await processLoginSuccess(
      makeLoginResponse({ activeArea: 'ADMIN', user: { id: 'a-1', name: 'Admin', role: 'ADMIN', mustChangePassword: false } }),
      new URLSearchParams(),
      pushAdmin,
    );
    expect(pushAdmin).toHaveBeenCalledWith('/admin');

    const pushSuporte = jest.fn();
    await processLoginSuccess(
      makeLoginResponse({ activeArea: 'SUPORTE', user: { id: 's-1', name: 'Sup', role: 'SUPORTE', mustChangePassword: false } }),
      new URLSearchParams(),
      pushSuporte,
    );
    expect(pushSuporte).toHaveBeenCalledWith('/suporte');
  });
});
