/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminPage from '../page';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: jest.fn() }),
  usePathname: () => '/admin',
}));

jest.mock('@/lib/auth-client', () => ({
  redirectToLogin: jest.fn(),
  ensureSessionHydrated: jest.fn(async () => true),
  performLogout: jest.fn(async () => {}),
}));

describe('AdminPage — Configurações Operacionais', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    sessionStorage.setItem('user_role', 'ADMIN');
    sessionStorage.setItem('access_token', 'token-123');

    (global as any).fetch = jest.fn((url: string) => {
      if (url.includes('/api/admin/plans')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ items: [{ id: 'ATLETA_PRO', name: 'Atleta Pro', target: 'ATLETA_INDEPENDENTE', monthlyPrice: 20, yearlyPrice: 200, features: [] }] }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => ({ data: { users: [] } }) });
    });
  });

  it('abre Configurações Operacionais ao clicar no botão Configurar', async () => {
    render(<AdminPage />);

    const configBtn = await screen.findByRole('button', { name: 'Configurar' });
    expect(configBtn).toBeInTheDocument();

    fireEvent.click(configBtn);

    await waitFor(() => {
      expect(screen.getByRole('heading', { level: 2, name: 'Configurações Operacionais' })).toBeInTheDocument();
      expect(screen.getByText('Planos & Precificação')).toBeInTheDocument();
      expect(screen.getByText('Catálogo de Planos')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Fechar' })).toBeInTheDocument();
  });
});
