/**
 * @jest-environment jsdom
 */
import { render, waitFor } from '@testing-library/react';
import { AuthMeProvider, useAuthMe } from '../AuthMeContext';
import {
  fetchAuthMe,
  getAuthMeErrorCode,
  isAuthMeUnauthorized,
} from '@/lib/auth-me-client';
import { clearAuthState, redirectToLogin } from '@/lib/auth-client-storage';
import * as navigation from 'next/navigation';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

jest.mock('@/lib/auth-me-client', () => ({
  fetchAuthMe: jest.fn(),
  refreshAuthMe: jest.fn(),
  isAuthMeUnauthorized: jest.fn(),
  getAuthMeErrorCode: jest.fn(),
}));

jest.mock('@/lib/auth-client-storage', () => ({
  clearAuthState: jest.fn(),
  redirectToLogin: jest.fn(),
}));

function Probe() {
  const { loading } = useAuthMe();
  return <span data-testid="loading">{String(loading)}</span>;
}

describe('AuthMeProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (fetchAuthMe as jest.Mock).mockResolvedValue({ user: { id: 'u-1' } });
    (isAuthMeUnauthorized as jest.Mock).mockReturnValue(false);
    (getAuthMeErrorCode as jest.Mock).mockReturnValue(null);
  });

  it('não busca /api/auth/me em rotas públicas de autenticação (/login)', async () => {
    (navigation.usePathname as jest.Mock).mockReturnValue('/login');
    const { getByTestId } = render(<AuthMeProvider><Probe /></AuthMeProvider>);
    await waitFor(() => expect(getByTestId('loading').textContent).toBe('false'));
    expect(fetchAuthMe).not.toHaveBeenCalled();
  });

  it('não busca /api/auth/me nem redireciona em rotas públicas de conteúdo (/matches/acompanhar)', async () => {
    (navigation.usePathname as jest.Mock).mockReturnValue('/matches/acompanhar/m-1');
    const { getByTestId } = render(<AuthMeProvider><Probe /></AuthMeProvider>);
    await waitFor(() => expect(getByTestId('loading').textContent).toBe('false'));
    expect(fetchAuthMe).not.toHaveBeenCalled();
    expect(redirectToLogin).not.toHaveBeenCalled();
  });

  it('busca /api/auth/me ao navegar para rota autenticada', async () => {
    (navigation.usePathname as jest.Mock).mockReturnValue('/login');
    const { rerender } = render(<AuthMeProvider><Probe /></AuthMeProvider>);
    expect(fetchAuthMe).not.toHaveBeenCalled();

    (navigation.usePathname as jest.Mock).mockReturnValue('/dashboard');
    rerender(<AuthMeProvider><Probe /></AuthMeProvider>);
    await waitFor(() => expect(fetchAuthMe).toHaveBeenCalledTimes(1));
  });

  it('limpa estado e redireciona com reason=session_revoked quando /api/auth/me retorna SESSION_REVOKED', async () => {
    (navigation.usePathname as jest.Mock).mockReturnValue('/dashboard');
    (fetchAuthMe as jest.Mock).mockResolvedValue(null);
    (isAuthMeUnauthorized as jest.Mock).mockReturnValue(true);
    (getAuthMeErrorCode as jest.Mock).mockReturnValue('SESSION_REVOKED');

    render(<AuthMeProvider><Probe /></AuthMeProvider>);

    await waitFor(() => expect(redirectToLogin).toHaveBeenCalledWith(undefined, 'exit=1&reason=session_revoked'));
    expect(clearAuthState).toHaveBeenCalledTimes(1);
  });
});
