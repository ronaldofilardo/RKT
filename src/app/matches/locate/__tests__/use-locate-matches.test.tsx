/** @jest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LocateMatchesPage from '../page';
import { matchesClient } from '@/services/matchesClient';

jest.mock('next/navigation', () => ({ useRouter: () => ({ back: jest.fn(), push: jest.fn() }) }));
jest.mock('@/services/matchesClient', () => ({ matchesClient: { listMatches: jest.fn() } }));

describe('LocateMatchesPage — torneios reais e erro visível', () => {
  beforeEach(() => jest.clearAllMocks());

  it('deriva opções de torneio dos dados reais sem opções mockadas', async () => {
    (matchesClient.listMatches as jest.Mock).mockResolvedValueOnce({
      data: {
        matches: [
          { id: '1', state: 'SCHEDULED', tournamentName: 'Torneio Real A', player1: { name: 'Ana' }, player2: { name: 'Bia' } },
          { id: '2', state: 'FINISHED', tournamentName: 'Open Real B', player1: { name: 'Leo' }, player2: { name: 'Rui' } },
        ],
      },
    });
    render(<LocateMatchesPage />);
    await waitFor(() => expect(screen.getByRole('option', { name: 'Torneio Real A' })).toBeInTheDocument());
    expect(screen.getByRole('option', { name: 'Open Real B' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Copa Clube 2026' })).toBeNull();
  });

  it('exibe erro com botão de retry em falha de rede', async () => {
    (matchesClient.listMatches as jest.Mock).mockRejectedValueOnce(new Error('offline'));
    render(<LocateMatchesPage />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível carregar as partidas agora.');
    (matchesClient.listMatches as jest.Mock).mockResolvedValueOnce({ data: { matches: [] } });
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await waitFor(() => expect(screen.getByText('Nenhuma partida encontrada')).toBeInTheDocument());
  });
});
