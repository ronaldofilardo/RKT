/**
 * @jest-environment jsdom
 */
import { render, screen, waitFor } from '@testing-library/react';
import {
  SessionStorageMock,
  defaultAuthStorage,
  mockAthletes,
  mockPush,
} from './atletasTestKit';

jest.mock(
  '@/app/atletas/EditAthleteModal',
  () => require('./atletasTestKit').editAthleteModalModuleMock,
  { virtual: true },
);
jest.mock(
  '@/app/match/new/components/NewAthleteModal',
  () => require('./atletasTestKit').newAthleteModalModuleMock,
  { virtual: true },
);
jest.mock(
  'next/navigation',
  () => ({
    useRouter: () => ({
      push: mockPush,
      replace: jest.fn(),
      back: jest.fn(),
      prefetch: jest.fn(),
    }),
  }),
  { virtual: true },
);
jest.mock(
  '@/lib/logger',
  () => ({
    logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() },
  }),
  { virtual: true },
);

import AtletasPage from '@/app/atletas/page';

global.fetch = jest.fn();

describe('AtletasPage (characterization) — Auth, Loading & Empty', () => {
  let mockSessionStorage: SessionStorageMock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockPush.mockClear();
    mockSessionStorage = defaultAuthStorage();
    mockSessionStorage.install();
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
      mockSessionStorage.removeItem('user_role');
      mockSessionStorage.setItem('access_token', 'token');
      render(<AtletasPage />);
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/login');
      });
    });

    it('NÃO deve redirecionar para /login quando só falta access_token no sessionStorage (o token vive no cookie httpOnly)', async () => {
      mockSessionStorage.setItem('user_role', 'ADMIN');
      mockSessionStorage.removeItem('access_token');
      render(<AtletasPage />);
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/players?userId=user-456', expect.anything());
      });
      expect(mockPush).not.toHaveBeenCalledWith('/login');
    });

    it('deve chamar loadAthletes no mount quando autenticado', async () => {
      render(<AtletasPage />);
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          '/api/players?userId=user-456',
          expect.objectContaining({
            headers: expect.objectContaining({ authorization: 'Bearer mock-token-123' }),
          }),
        );
      });
    });
  });

  describe('Loading State', () => {
    it('deve mostrar "Carregando..." enquanto loading', () => {
      (global.fetch as jest.Mock).mockImplementation(
        () => new Promise(resolve => setTimeout(() => resolve({ ok: true, json: async () => ({ data: { players: [] } }) }), 100)),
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
      (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ data: { players: [] } }) });
      render(<AtletasPage />);
      await waitFor(() => {
        expect(screen.getByText('Nenhum atleta cadastrado')).toBeInTheDocument();
        expect(screen.getByText('Cadastre atletas para começar a utilizar o sistema.')).toBeInTheDocument();
      });
    });

    it('deve mostrar contador 0 no header', async () => {
      (global.fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ data: { players: [] } }) });
      render(<AtletasPage />);
      await waitFor(() => {
        expect(screen.getByText('0')).toBeInTheDocument();
      });
    });
  });
});
