/**
 * @jest-environment jsdom
 */
/**
 * CHARACTERIZATION TESTS — atletas/page.tsx
 *
 * Propósito: Capturar comportamento OBSERVADO da página de atletas
 * Data: 2026-08-18
 * Owner: @qa
 *
 * Comportamentos suspeitos (resolvidos/observações):
 * - sessionStorage access no render — design intencional (client-side auth check)
 * - router.push('/login') no useEffect — comportamento correto de auth redirect
 * - TD-006: error handling agora diferenciado via reportApiError() centralizado (resolved 2026-07-28)
 * - delete modal inline — escolha de design (componente de uso único)
 * - loadAthletes sem cache/otimismo — Refactor pendente (não bug)
 * - formatRankings inline — lógica simples o suficiente para manter no componente
 */

import { render, screen, fireEvent, waitFor, act, within } from '@testing-library/react';
import React from 'react';

// Mock dos componentes filhos - usando factory functions para evitar hoisting issues
jest.mock('@/app/atletas/EditAthleteModal', () => ({
  __esModule: true,
  default: ({ athlete, isOpen, onClose, onSave }: any) =>
    isOpen ? React.createElement('div', { 'data-testid': 'edit-athlete-modal' },
      React.createElement('h2', null, 'Editar Atleta'),
      React.createElement('input', { defaultValue: athlete?.name || '' }),
      React.createElement('button', { onClick: onClose }, 'Cancelar'),
      React.createElement('button', { onClick: () => onSave({ name: athlete?.name || '' }) }, 'Salvar Alterações')
    ) : null,
  EditAthleteModal: ({ athlete, isOpen, onClose, onSave }: any) =>
    isOpen ? React.createElement('div', { 'data-testid': 'edit-athlete-modal' },
      React.createElement('h2', null, 'Editar Atleta'),
      React.createElement('input', { defaultValue: athlete?.name || '' }),
      React.createElement('button', { onClick: onClose }, 'Cancelar'),
      React.createElement('button', { onClick: () => onSave({ name: athlete?.name || '' }) }, 'Salvar Alterações')
    ) : null,
}), { virtual: true });

jest.mock('@/app/match/new/components/NewAthleteModal', () => ({
  __esModule: true,
  default: ({ isOpen, onClose, onCreated }: any) =>
    isOpen ? React.createElement('div', { 'data-testid': 'new-athlete-modal' },
      React.createElement('h2', null, 'Novo Atleta'),
      React.createElement('button', { onClick: onClose }, 'Fechar'),
      React.createElement('button', { onClick: onCreated }, 'Criar')
    ) : null,
  NewAthleteModal: ({ isOpen, onClose, onCreated }: any) =>
    isOpen ? React.createElement('div', { 'data-testid': 'new-athlete-modal' },
      React.createElement('h2', null, 'Novo Atleta'),
      React.createElement('button', { onClick: onClose }, 'Fechar'),
      React.createElement('button', { onClick: onCreated }, 'Criar')
    ) : null,
}), { virtual: true });

import AtletasPage from '@/app/atletas/page';

// Mock de fetch global
global.fetch = jest.fn();

// Mock de next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    back: jest.fn(),
    prefetch: jest.fn(),
  }),
}), { virtual: true });

// Mock do logger
jest.mock('@/lib/logger', () => ({
  logger: {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
    debug: jest.fn(),
  },
}), { virtual: true });

const mockAthletes = [
  {
    id: 'p1',
    name: 'Eduardo',
    gender: 'MALE',
    birthDate: '2010-03-15',
    age: 15,
    dominance: 'RIGHT',
    backhand: 'ONE_HANDED',
    rankings: {
      ESTADUAL: { category: '15-16', class: '4ªMA', position: 3 },
    },
  },
  {
    id: 'p2',
    name: 'Maria',
    gender: 'FEMALE',
    birthDate: '2008-07-22',
    age: 17,
    dominance: 'LEFT',
    backhand: 'TWO_HANDED',
    rankings: {
      CBT: { category: '17-18', position: 5 },
      ITF: { category: '17-18', class: 'A', position: 12, juvenilePosition: 3 },
    },
  },
  {
    id: 'p3',
    name: 'João',
    gender: 'MALE',
    birthDate: '2012-01-10',
    age: 13,
    dominance: 'RIGHT',
    backhand: 'ONE_HANDED',
    rankings: null,
  },
];

// SessionStorageMock utility
class SessionStorageMock {
  private store: Map<string, string | null>;
  private original: Storage;

  constructor(initialData: Record<string, string | null> = {}) {
    this.store = new Map(Object.entries(initialData));
    this.original = global.sessionStorage;
  }

  install() {
    Object.defineProperty(global, 'sessionStorage', {
      value: {
        getItem: (key: string) => this.store.get(key) ?? null,
        setItem: (key: string, value: string) => this.store.set(key, value),
        removeItem: (key: string) => this.store.delete(key),
        clear: () => this.store.clear(),
        get length() { return this.store.size; },
        key: (index: number) => Array.from(this.store.keys())[index] ?? null,
      },
      writable: true,
    });
  }

  uninstall() {
    Object.defineProperty(global, 'sessionStorage', {
      value: this.original,
      writable: true,
    });
  }

  setItem(key: string, value: string | null) {
    if (value === null) {
      this.store.delete(key);
    } else {
      this.store.set(key, value);
    }
  }

  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
}

describe('AtletasPage (characterization)', () => {
  let mockSessionStorage: SessionStorageMock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPush.mockClear();

    // Mock sessionStorage
    mockSessionStorage = new SessionStorageMock({
      access_token: 'mock-token-123',
      user_id: 'user-456',
      user_role: 'ADMIN',
    });
    mockSessionStorage.install();

    // Mock fetch para loadAthletes
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ data: { players: mockAthletes } }),
    });
  });

  afterEach(() => {
    mockSessionStorage.uninstall();
    jest.resetModules();
  });

  describe('Mount & Auth', () => {
    it('deve redirecionar para /login quando não há user_role', async () => {
      mockSessionStorage.setItem('user_role', null);
      mockSessionStorage.setItem('access_token', 'token');

      render(<AtletasPage />);

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });
    });

    it('NÃO deve redirecionar para /login quando só falta access_token no sessionStorage (o token vive no cookie httpOnly)', async () => {
      mockSessionStorage.setItem('user_role', 'ADMIN');
      mockSessionStorage.setItem('access_token', null);

      render(<AtletasPage />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          '/api/players?userId=user-456',
          expect.anything(),
        );
      });
      expect(mockPush).not.toHaveBeenCalledWith('/login');
    });


    it('deve chamar loadAthletes no mount quando autenticado', async () => {
      render(<AtletasPage />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          '/api/players?userId=user-456',
          expect.objectContaining({
            headers: expect.objectContaining({
              authorization: 'Bearer mock-token-123',
            }),
          })
        );
      });
    });
  });

  describe('Loading State', () => {
    it('deve mostrar "Carregando..." enquanto loading', () => {
      (global.fetch as jest.Mock).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({
          ok: true,
          json: async () => ({ data: { players: [] } }),
        }), 100))
      );

      render(<AtletasPage />);

      expect(screen.getByRole('status', { name: 'Carregando atletas...' })).toBeInTheDocument();
    });

    it('deve esconder loading após carregar atletas', async () => {
      render(<AtletasPage />);

      await waitFor(() => {
        expect(screen.queryByText('Carregando...')).not.toBeInTheDocument();
      });
    });
  });

  describe('Empty State', () => {
    it('deve mostrar estado vazio quando nenhum atleta', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ data: { players: [] } }),
      });

      render(<AtletasPage />);

      await waitFor(() => {
        expect(screen.getByText('Nenhum atleta cadastrado')).toBeInTheDocument();
        expect(screen.getByText('Cadastre atletas para começar a utilizar o sistema.')).toBeInTheDocument();
      });
    });

    it('deve mostrar contador 0 no header', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({
        ok: true,
        json: async () => ({ data: { players: [] } }),
      });

      render(<AtletasPage />);

      await waitFor(() => {
        expect(screen.getByText('0')).toBeInTheDocument();
      });
    });
  });

  describe('Athlete List Rendering', () => {
    beforeEach(async () => {
      render(<AtletasPage />);
      await waitFor(() => {
        expect(screen.getByRole('table')).toBeInTheDocument();
      });
    });

    it('deve renderizar todos os atletas na tabela', async () => {
      const table = within(screen.getByRole('table'));
      expect(table.getByText('Eduardo')).toBeInTheDocument();
      expect(table.getByText('Maria')).toBeInTheDocument();
      expect(table.getByText('João')).toBeInTheDocument();
    });

    it('deve mostrar contador correto no header', async () => {
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('deve mostrar idade quando disponível', async () => {
      // A idade exibida é calculada a partir da data de nascimento completa
      // (mesma regra da tabela do gestor); sem birthDate, usa a idade gravada.
      const table = within(screen.getByRole('table'));
      const ageLabel = (birthDate: string) => {
        const [y, m, d] = birthDate.split('-').map(Number);
        const today = new Date();
        let age = today.getFullYear() - y;
        const beforeBirthday = today.getMonth() + 1 < m || (today.getMonth() + 1 === m && today.getDate() < d);
        if (beforeBirthday) age -= 1;
        return `${age} anos`;
      };
      expect(table.getByText(new RegExp(ageLabel('2010-03-15')))).toBeInTheDocument();
      expect(table.getByText(new RegExp(ageLabel('2008-07-22')))).toBeInTheDocument();
      expect(table.getByText(new RegExp(ageLabel('2012-01-10')))).toBeInTheDocument();
    });

    it('deve formatar rankings com badge sky', async () => {
      const table = within(screen.getByRole('table'));
      // Eduardo: ESTADUAL #3 (15-16 4ªMA)
      expect(table.getByText('Estadual #3 (15-16 4ªMA)')).toBeInTheDocument();
      // Maria: CBT #5 (17-18) e ITF #12 (17-18 A) · JJ #3
      expect(table.getByText('CBT #5 (17-18)')).toBeInTheDocument();
      expect(table.getByText((content: string) => content.includes('ITF #12') && content.includes('JJ #3'))).toBeInTheDocument();
      // João: sem rankings (coluna Rankings = 5ª na tabela de 7 colunas, índice 4)
      const joaoRow = table.getByText('João').closest('tr') as HTMLElement;
      expect(joaoRow.querySelectorAll('td')[4]).toHaveTextContent('-');
    });
  });

  describe('Delete Athlete Modal', () => {
    beforeEach(async () => {
      render(<AtletasPage />);
      await waitFor(() => {
        expect(screen.getByRole('table')).toBeInTheDocument();
      });
    });

    it('deve fechar a modal de exclusão ao pressionar Enter no backdrop', async () => {
      const deleteButtons = screen.getAllByRole('button', { name: /excluir/i });
      // Clica no botão "Excluir" do primeiro atleta
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/Tem certeza que deseja excluir/)).toBeInTheDocument();
      });

      // Busca o backdrop pela role de botão e aria-label (a11y fix)
      const backdrop = screen.getByRole('button', { name: /fechar modal/i });
      expect(backdrop).toBeInTheDocument();

      // Dispara o evento de teclado
      fireEvent.keyDown(backdrop, { key: 'Enter', code: 'Enter' });

      // Modal deve sumir
      await waitFor(() => {
        expect(screen.queryByText(/Tem certeza que deseja excluir/)).not.toBeInTheDocument();
      });
    });
  });

});