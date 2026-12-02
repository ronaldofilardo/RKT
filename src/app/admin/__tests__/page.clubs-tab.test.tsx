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

// CT1: trial em andamento (20d restantes), billing não isento → botão "Isentar"
// CT2: isento, bloqueado → badge EXEMPT + "Isento" na coluna Cobrança → botão "Reativar"
// CT3: inadimplente, billing não isento → botão "Isentar"
const CLUBS = [
  {
    id: 'ct1', name: 'Academia Alpha', slug: 'alpha', status: 'ACTIVE',
    billingExempt: false, cnpj: '12345678000190', legalName: 'Alpha Ltda', email: 'contato@alpha.com',
    billingState: { status: 'FREE_TRIAL', daysRemaining: 20, daysOverdue: null, pastDueSince: null, planTier: null, cycle: null, currentPeriodEnd: null },
  },
  {
    id: 'ct2', name: 'Clube Beta', slug: 'beta', status: 'SUSPENDED',
    billingExempt: true, cnpj: null, legalName: null, phone: '41999999999',
    billingState: { status: 'EXEMPT', daysRemaining: null, daysOverdue: null, pastDueSince: null, planTier: null, cycle: null, currentPeriodEnd: null },
  },
  {
    id: 'ct3', name: 'Clube Gamma', slug: 'gamma', status: 'ACTIVE',
    billingExempt: false, cnpj: null, legalName: null, email: null,
    billingState: { status: 'PAST_DUE', daysRemaining: null, daysOverdue: 7, pastDueSince: '2024-06-08T00:00:00Z', planTier: 'CT_FULL', cycle: 'MONTHLY', currentPeriodEnd: null },
  },
];

describe('AdminPage — aba Clubes e Academias (com billingState)', () => {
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

  it('exibe os badges de situação financeira corretamente', async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Clubes e Academias' }));

    await waitFor(() => {
      expect(screen.getByText(/Trial · 20d restantes/i)).toBeInTheDocument();
      // "Isento" aparece 2x para ct2: badge do billingState + coluna Cobrança — ambos corretos
      expect(screen.getAllByText('Isento')).toHaveLength(2);
      expect(screen.getByText(/Inadimplente · 7d/i)).toBeInTheDocument();
    });
  });

  it('exibe os cards de resumo financeiro com contagens corretas', async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Clubes e Academias' }));

    await waitFor(() => {
      // Card inadimplentes: 1 (ct3), card ativos: 1 (ct2 EXEMPT conta como ativo)
      // Buscar pelo label do card para não confundir com outras ocorrências de "1"
      expect(screen.getByText(/🟠 Inadimplentes/)).toBeInTheDocument();
      // Verificar a contagem dentro do card pelo data-testid ou pela estrutura pai
      const inadimpCard = screen.getByText(/🟠 Inadimplentes/).closest('button');
      expect(inadimpCard).toHaveTextContent('1');
    });
  });

  it('filtra por PAST_DUE ao clicar no card de inadimplentes', async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Clubes e Academias' }));

    await screen.findByText('Academia Alpha');

    fireEvent.click(screen.getByText(/🟠 Inadimplentes/));

    await waitFor(() => {
      expect(screen.queryByText('Academia Alpha')).not.toBeInTheDocument();
      expect(screen.queryByText('Clube Beta')).not.toBeInTheDocument();
      expect(screen.getByText('Clube Gamma')).toBeInTheDocument();
    });
  });

  it('mantém os filtros de status operacional (Ativos / Bloqueados)', async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Clubes e Academias' }));

    await screen.findByText('Academia Alpha');

    fireEvent.click(screen.getByRole('button', { name: 'Bloqueados' }));

    await waitFor(() => {
      expect(screen.queryByText('Academia Alpha')).not.toBeInTheDocument();
      expect(screen.getByText('Clube Beta')).toBeInTheDocument();
    });
  });

  it('filtra clubes em trial pelo botão Em Trial', async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Clubes e Academias' }));

    await screen.findByText('Academia Alpha');
    fireEvent.click(screen.getByRole('button', { name: 'Em Trial' }));

    await waitFor(() => {
      expect(screen.getByText('Academia Alpha')).toBeInTheDocument();
      expect(screen.queryByText('Clube Beta')).not.toBeInTheDocument();
      expect(screen.queryByText('Clube Gamma')).not.toBeInTheDocument();
    });
  });

  it('permite isentar clube e reativar a cobrança', async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Clubes e Academias' }));

    await screen.findByText('Academia Alpha');

    // ct1 e ct3 têm billingExempt:false → 2 botões "Isentar"; clicar no primeiro (Academia Alpha)
    const isentarBtns = screen.getAllByRole('button', { name: 'Isentar' });
    expect(isentarBtns).toHaveLength(2);
    fireEvent.click(isentarBtns[0]);

    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'Reativar' })).toHaveLength(2);
    });
  });
});
