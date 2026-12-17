/**
 * @jest-environment jsdom
 */
import { render, waitFor } from '@testing-library/react';
import { AuthMeProvider, useAuthMe } from '../AuthMeContext';
import { fetchAuthMe } from '@/lib/auth-me-client';
import * as navigation from 'next/navigation';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}));

jest.mock('@/lib/auth-me-client', () => ({
  fetchAuthMe: jest.fn(),
  refreshAuthMe: jest.fn(),
}));

function Probe() {
  const { loading } = useAuthMe();
  return <span data-testid="loading">{String(loading)}</span>;
}

describe('AuthMeProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (fetchAuthMe as jest.Mock).mockResolvedValue({ user: { id: 'u-1' } });
  });

  it('não busca /api/auth/me em rotas públicas de autenticação (/login)', async () => {
    (navigation.usePathname as jest.Mock).mockReturnValue('/login');
    const { getByTestId } = render(<AuthMeProvider><Probe /></AuthMeProvider>);
    await waitFor(() => expect(getByTestId('loading').textContent).toBe('false'));
    expect(fetchAuthMe).not.toHaveBeenCalled();
  });

  it('busca /api/auth/me ao navegar para rota autenticada', async () => {
    (navigation.usePathname as jest.Mock).mockReturnValue('/login');
    const { rerender } = render(<AuthMeProvider><Probe /></AuthMeProvider>);
    expect(fetchAuthMe).not.toHaveBeenCalled();

    (navigation.usePathname as jest.Mock).mockReturnValue('/dashboard');
    rerender(<AuthMeProvider><Probe /></AuthMeProvider>);
    await waitFor(() => expect(fetchAuthMe).toHaveBeenCalledTimes(1));
  });
});
