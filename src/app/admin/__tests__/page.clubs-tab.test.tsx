/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import AdminPage from '../page';

const mockPush = jest.fn();
const mockRouter = { push: mockPush, replace: jest.fn() };

jest.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => '/admin',
}));

jest.mock('@/lib/auth-client', () => ({
  redirectToLogin: jest.fn(),
  ensureSessionHydrated: jest.fn(async () => true),
  performLogout: jest.fn(async () => {}),
}));

const CLUBS = [
  { id: 'ct1', name: 'Academia Alpha', slug: 'alpha', status: 'ACTIVE', billingExempt: false, cnpj: '12345678000190', legalName: 'Alpha Ltda', email: 'contato@alpha.com' },
  { id: 'ct2', name: 'Clube Beta', slug: 'beta', status: 'SUSPENDED', billingExempt: true, cnpj: null, legalName: null, phone: '41999999999' },
];

describe('AdminPage — aba Clubes e Academias', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sessionStorage.clear();
    sessionStorage.setItem('user_role', 'ADMIN');
    sessionStorage.setItem('access_token', 'token-123');

    (global as any).fetch = jest.fn(async (url: string, init?: RequestInit) => {
      if (url.includes('/billing-exempt') && init?.method === 'PATCH') {
        const parsed = JSON.parse(String(init.body));
        return {
          ok: true,
          json: async () => ({ item: { ...CLUBS[0], billingExempt: parsed.billingExempt } }),
        } as Response;
      }
      if (url.includes('/api/admin/clubs')) {
        return { ok: true, json: async () => ({ items: CLUBS }) } as Response;
      }
      return { ok: true, json: async () => ({ data: { users: [] } }) } as Response;
    });
  });

  it('lista todos os clubes e academias com seus respectivos status e permite filtrar', async () => {
    render(<AdminPage />);

    const clubsTab = await screen.findByRole('tab', { name: 'Clubes e Academias' });
    fireEvent.click(clubsTab);

    await waitFor(() => {
      expect(screen.getByText('Academia Alpha')).toBeInTheDocument();
      expect(screen.getByText('Clube Beta')).toBeInTheDocument();
      expect(screen.getByText('Ativo')).toBeInTheDocument();
      expect(screen.getByText('Bloqueado')).toBeInTheDocument();
      expect(screen.getByText('Cobrança ativa')).toBeInTheDocument();
      expect(screen.getByText('Isento')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Ativos' }));
    expect(screen.getByText('Academia Alpha')).toBeInTheDocument();
    expect(screen.queryByText('Clube Beta')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Bloqueados' }));
    expect(screen.queryByText('Academia Alpha')).not.toBeInTheDocument();
    expect(screen.getByText('Clube Beta')).toBeInTheDocument();
  });

  it('permite isentar clube e reativar a cobrança pelo mesmo botão', async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Clubes e Academias' }));

    await screen.findByText('Academia Alpha');
    fireEvent.click(screen.getByRole('button', { name: 'Isentar' }));

    await waitFor(() => {
      expect(screen.getAllByText('Isento')).toHaveLength(2);
      expect(screen.getAllByRole('button', { name: 'Reativar' })).toHaveLength(2);
    });

    fireEvent.click(screen.getAllByRole('button', { name: 'Reativar' })[0]);

    await waitFor(() => {
      expect(screen.getByText('Cobrança ativa')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Isentar' })).toBeInTheDocument();
    });
  });
});
