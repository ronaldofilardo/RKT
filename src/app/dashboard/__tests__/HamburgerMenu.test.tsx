/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';
import { useRouter, usePathname } from 'next/navigation';

// Mock do useRouter e usePathname
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));

// Mock do MatchCard
jest.mock('@/components/dashboard/MatchCard', () => ({
  MatchCard: ({ match, onClick, onReport }: any) => (
    <div
      data-testid="match-card"
      role="button"
      tabIndex={0}
      onClick={() => onClick?.(match)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(match);
        }
      }}
    >
      {match.player1?.name} vs {match.player2?.name}
    </div>
  ),
}));

jest.mock('@/components/Toast', () => ({
  useToast: () => ({
    toast: jest.fn(),
  }),
}));

// Mock do useSession
jest.mock('@/contexts/SessionContext', () => ({
  useSession: () => ({
    setSession: jest.fn(),
    setPendingEdit: jest.fn(),
    writeToSessionStorage: jest.fn(),
  }),
}));

// Mock do matchConfig
jest.mock('@/lib/matchConfig', () => ({
  getMatchFormatRules: jest.fn(),
  validateSetScore: jest.fn(),
  isMatchTiebreakActive: jest.fn(),
}));

describe('DashboardPage - Menu Hamburguer (TD-046)', () => {
  const ORIGINAL_NODE_ENV = process.env.NODE_ENV;
  const mockRouter = {
    push: jest.fn(),
    replace: jest.fn(),
  };

  const setupSessionStorage = (userId: string, userRole: string) => {
    const sessionStorageMock = {
      getItem: jest.fn((key: string) => {
        if (key === 'user_id') return userId;
        if (key === 'user_role') return userRole;
        return null;
      }),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    };
    Object.defineProperty(window, 'sessionStorage', {
      value: sessionStorageMock,
      writable: true,
    });
    return sessionStorageMock;
  };

  const openMenu = async () => {
    const menuButton = await waitFor(() => {
      return screen.getByTestId('hamburger-menu-button');
    });
    fireEvent.click(menuButton);
    await waitFor(() => {
      expect(screen.getByText(/menu/i)).toBeInTheDocument();
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (usePathname as jest.Mock).mockReturnValue('/dashboard');

    // Mock de fetch
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ matches: [] }),
      } as any)
    ) as jest.Mock;
  });

  afterEach(() => {
    // Restaura o ambiente: só o teste de logout força o ramo de produção (NODE_ENV !== 'test')
    process.env.NODE_ENV = ORIGINAL_NODE_ENV;
  });

  it('deve renderizar o botão do menu hamburguer', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    // Aguarda o loading terminar e o botão aparecer
    await waitFor(() => {
      const menuButton = screen.getByTestId('hamburger-menu-button');
      expect(menuButton).toBeInTheDocument();
    });
  });

  it('deve abrir o menu ao clicar no botão hamburguer', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Verifica se o botão de fechar está presente
    expect(screen.getByRole('button', { name: /fechar menu/i })).toBeInTheDocument();
  });

  it('deve fechar o menu ao clicar no botão de fechar', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Fecha o menu
    const closeButton = screen.getByRole('button', { name: /fechar menu/i });
    fireEvent.click(closeButton);

    // Verifica se o menu foi fechado
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /fechar menu/i })).not.toBeInTheDocument();
    });
  });

  it('deve navegar para Início ao clicar no item de menu Início', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Pega o segundo elemento "Início" (o primeiro está no header, o segundo no menu)
    const inicioItems = screen.getAllByText(/início/i);
    const inicioItem = inicioItems[1];
    fireEvent.click(inicioItem);

    // Verifica se navegou para /dashboard
    expect(mockRouter.push).toHaveBeenCalledWith('/dashboard');
  });

  it('deve navegar para Histórico ao clicar no item de menu Histórico', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Clica em Histórico
    const historyItem = screen.getByText(/histórico/i);
    fireEvent.click(historyItem);

    // Verifica se navegou para /historico
    expect(mockRouter.push).toHaveBeenCalledWith('/historico');
  });

  it('deve navegar para Partidas Anotadas ao clicar no item correspondente', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Clica em Partidas Anotadas
    const annotatedItem = screen.getByText(/partidas anotadas/i);
    fireEvent.click(annotatedItem);

    // Verifica se navegou para /partidasanotadas
    expect(mockRouter.push).toHaveBeenCalledWith('/partidasanotadas');
  });

  it('deve navegar para Ao Vivo ao clicar no item correspondente', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Clica em Ao Vivo
    const liveItem = screen.getByText(/ao vivo/i);
    fireEvent.click(liveItem);

    // Verifica se navegou para /partidasaovivo
    expect(mockRouter.push).toHaveBeenCalledWith('/partidasaovivo');
  });

  it('deve navegar para Aguardando ao clicar no item correspondente', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Clica em Aguardando
    const pendingItem = screen.getByText(/aguardando/i);
    fireEvent.click(pendingItem);

    // Verifica se navegou para /aguardandoanotador
    expect(mockRouter.push).toHaveBeenCalledWith('/aguardandoanotador');
  });

  it('deve navegar para Dados Pessoais ao clicar no item correspondente', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Clica em Dados Pessoais
    const profileItem = screen.getByText(/dados pessoais/i);
    fireEvent.click(profileItem);

    // Verifica se navegou para /dados-pessoais
    expect(mockRouter.push).toHaveBeenCalledWith('/dados-pessoais');
  });

  it('deve mostrar o item Admin no menu quando usuário for ADMIN', async () => {
    setupSessionStorage('user-123', 'ADMIN');

    render(<DashboardPage />);

    await openMenu();

    // Pega o segundo elemento "Admin" (o primeiro está no header, o segundo no menu)
    const adminItems = screen.getAllByText(/admin/i);
    expect(adminItems.length).toBeGreaterThanOrEqual(2);
    expect(adminItems[1]).toBeInTheDocument();
  });

  it('não deve mostrar o item Admin no menu quando usuário não for ADMIN', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Verifica se o item Admin NÃO está presente
    expect(screen.queryByText(/admin/i)).not.toBeInTheDocument();
  });

  it('deve chamar endSession ao clicar no item Sair', async () => {
    const sessionStorageMock = setupSessionStorage('user-123', 'ATHLETE');

    // O logout usa um alertdialog integrado ao sistema; window.confirm nativo não pode ser usado
    const confirmSpy = jest.fn(() => true);
    window.confirm = confirmSpy;

    // Ramo de produção do confirmLogout: POST /api/auth/logout + window.location.replace('/login?exit=1')
    Object.defineProperty(window, 'location', {
      value: { pathname: '/dashboard', assign: jest.fn(), replace: jest.fn() },
      writable: true,
    });
    process.env.NODE_ENV = 'development';

    render(<DashboardPage />);

    await openMenu();

    // Pega o elemento "Sair" no menu
    const sairItems = screen.getAllByText(/sair/i);
    const logoutItem = sairItems[sairItems.length - 1];
    fireEvent.click(logoutItem);

    // Ainda não saiu: aguardando a confirmação no alertdialog
    const dialog = await screen.findByRole('alertdialog');
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(window.location.replace).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: 'Sair' }));

    // confirmLogout é async: primeiro o POST de logout, depois a limpeza local
    await waitFor(() =>
      expect(global.fetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' })
    );
    // clearAuthState chama removeItem para cada chave
    expect(sessionStorageMock.removeItem).toHaveBeenCalled();

    // Só então redireciona para /login?exit=1 (full navigation, sem router do Next)
    await waitFor(() =>
      expect(window.location.replace).toHaveBeenCalledWith('/login?exit=1')
    );
    expect(mockRouter.replace).not.toHaveBeenCalledWith('/login');
    const stayingDialog = screen.getByRole('alertdialog');
    expect(stayingDialog).toBeInTheDocument();
    expect(within(stayingDialog).getByRole('button', { name: 'Saindo...' })).toBeDisabled();
  });

  it('deve cancelar o logout pelo alertdialog sem limpar a sessão', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    const sairList = screen.getAllByText(/sair/i);
    fireEvent.click(sairList[sairList.length - 1]);

    const dialog = await screen.findByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    // Cancelar não dispara o fluxo de logout nem a navegação para /login
    expect(global.fetch).not.toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' });
    expect(mockRouter.replace).not.toHaveBeenCalledWith('/login');
  });

  it('deve renderizar itens de menu com estilo adequado', async () => {
    setupSessionStorage('user-123', 'ATHLETE');

    render(<DashboardPage />);

    await openMenu();

    // Verifica que o menu tem múltiplos itens de navegação com ícones SVG
    const nav = screen.getByRole('navigation', { name: 'Menu' });
    const menuButtons = Array.from(nav.querySelectorAll('ul li button'));
    
    // Deve ter pelo menos 6 itens de menu
    expect(menuButtons.length).toBeGreaterThanOrEqual(6);
    
    // Verifica que os botões têm ícone SVG e classes de estilo adequadas
    menuButtons.forEach(btn => {
      expect(btn.querySelector('svg')).toBeInTheDocument();
      expect(btn.className).toContain('rounded-lg');
      expect(btn.className).toContain('transition-colors');
    });
  });

});