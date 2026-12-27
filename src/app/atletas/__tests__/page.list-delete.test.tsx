/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import {
  SessionStorageMock,
  ageLabel,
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

describe('AtletasPage (characterization) — List & Delete Modal', () => {
  let mockSessionStorage: SessionStorageMock;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPush.mockClear();
    mockSessionStorage = defaultAuthStorage();
    mockSessionStorage.install();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ data: { players: mockAthletes } }),
    });
    render(<AtletasPage />);
    await waitFor(() => {
      expect(screen.getByRole('table')).toBeInTheDocument();
    });
  });

  afterEach(() => {
    mockSessionStorage.uninstall();
    jest.resetModules();
  });

  describe('Athlete List Rendering', () => {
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
      const table = within(screen.getByRole('table'));
      expect(table.getByText(new RegExp(ageLabel('2010-03-15')))).toBeInTheDocument();
      expect(table.getByText(new RegExp(ageLabel('2008-07-22')))).toBeInTheDocument();
      expect(table.getByText(new RegExp(ageLabel('2012-01-10')))).toBeInTheDocument();
    });

    it('deve formatar rankings com badge sky', async () => {
      const table = within(screen.getByRole('table'));
      expect(table.getByText('Estadual #3 (15-16 4ªMA)')).toBeInTheDocument();
      expect(table.getByText('CBT #5 (17-18)')).toBeInTheDocument();
      expect(table.getByText((content: string) => content.includes('ITF #12') && content.includes('JJ #3'))).toBeInTheDocument();
      const joaoRow = table.getByText('João').closest('tr') as HTMLElement;
      expect(joaoRow.querySelectorAll('td')[4]).toHaveTextContent('-');
    });
  });

  describe('Delete Athlete Modal', () => {
    it('deve fechar a modal de exclusão ao pressionar Enter no backdrop', async () => {
      const deleteButtons = screen.getAllByRole('button', { name: /excluir/i });
      fireEvent.click(deleteButtons[0]);

      await waitFor(() => {
        expect(screen.getByText(/Tem certeza que deseja excluir/)).toBeInTheDocument();
      });

      const backdrop = screen.getByRole('button', { name: /fechar modal/i });
      expect(backdrop).toBeInTheDocument();
      fireEvent.keyDown(backdrop, { key: 'Enter', code: 'Enter' });

      await waitFor(() => {
        expect(screen.queryByText(/Tem certeza que deseja excluir/)).not.toBeInTheDocument();
      });
    });
  });
});
