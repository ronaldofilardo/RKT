/** @jest-environment jsdom */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ScoringPage from '@/app/match/[id]/scoring/page';
import { createModalStack, mockFetchJson, mockMatchData, mockMatchDataFinished } from './scoringPageFixtures';

jest.mock('next/navigation', () => ({
  useParams: () => ({ id: 'test-match-id' }),
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/match/test-match-id/scoring',
  useSearchParams: () => new URLSearchParams(),
}));
jest.mock('@/hooks/useOfflineSync', () => ({ useOfflineSync: () => ({ enqueue: jest.fn(), isOnline: true, flush: jest.fn() }) }));
jest.mock('@/hooks/useOfflineMatchSync', () => ({ useOfflineMatchSync: () => ({ syncPendingMatches: jest.fn() }) }));
jest.mock('@/components/Toast', () => ({ useToast: () => ({ toast: jest.fn() }) }));
jest.mock('@/hooks/useScoreboardUIState', () => ({
  useScoreboardUIState: () => ({
    state: { serveStep: 'none', firstServeError: null },
    openServeErrorModal: jest.fn(), closeServeErrorModal: jest.fn(),
    setFirstServeError: jest.fn(), clearFirstServeError: jest.fn(), setServeStep: jest.fn(),
  }),
}));
jest.mock('@/hooks/useSessionManager', () => ({ useSessionManager: () => ({ abandonCurrentSession: jest.fn(), openEditScoreModal: jest.fn() }) }));
jest.mock('@/contexts/SessionContext', () => ({
  useSession: () => ({ session: { pendingEditScore: null }, restoreFromSessionStorage: jest.fn(), clearPendingEdit: jest.fn(), updateScore: jest.fn() }),
}));
let mockModalStack = createModalStack();
jest.mock('@/hooks/useModalStack', () => ({ useModalStack: () => mockModalStack }));
jest.mock('@/components/scoring/PlayerCard', () => ({
  PlayerCard: (p: { side: string; player?: { name?: string }; onPoint?: () => void }) => (
    <div data-testid={`player-card-${p.side}`}>{p.player?.name}<button onClick={p.onPoint}>Point</button></div>
  ),
}));
jest.mock('@/components/scoring/ContextBadges', () => ({ ContextBadges: () => <div data-testid="context-badges" /> }));
jest.mock('@/components/scoring/ScoreboardCard', () => ({ ScoreboardCard: () => <div data-testid="scoreboard-card" /> }));
jest.mock('@/components/scoring/ActionBar', () => ({
  ActionBar: (p: { onVoltar?: (s: string) => void; onFontSmaller?: () => void; onFontBigger?: () => void; onEditScore?: () => void; onClose?: () => void }) => (
    <div data-testid="action-bar">
      <button onClick={() => p.onVoltar?.('none')}>Voltar</button>
      <button onClick={p.onFontSmaller}>A−</button>
      <button onClick={p.onFontBigger}>A+</button>
      <button onClick={p.onEditScore}>Edit</button>
      {p.onClose && <button onClick={p.onClose} aria-label="Sair da partida">Exit</button>}
    </div>
  ),
}));
jest.mock('@/components/scoring/SetupModal', () => ({ SetupModal: () => <div data-testid="setup-modal" /> }));
jest.mock('@/components/scoring/UndoConfirmModal', () => ({ UndoConfirmModal: () => <div data-testid="undo-modal" /> }));
jest.mock('@/components/scoring/PointDetailsModal', () => ({ PointDetailsModal: () => <div data-testid="point-details-modal" /> }));
jest.mock('@/components/scoring/EditScoreModal', () => ({ EditScoreModal: () => <div data-testid="edit-score-modal" /> }));
jest.mock('@/components/scoring/CourtBackground', () => ({ __esModule: true, default: () => <div data-testid="court-background" /> }));
jest.mock('@/components/scoring/AnnotationSessionPanel', () => ({ AnnotationSessionPanel: () => <div data-testid="annotation-session-panel" /> }));

describe('ScoringPage — visualização e navegação', () => {
  beforeEach(() => { jest.clearAllMocks(); sessionStorage.clear(); mockModalStack = createModalStack(); });

  it('exibe spinner enquanto carrega a partida', () => {
    global.fetch = jest.fn(() => new Promise(() => {})) as jest.Mock;
    render(<ScoringPage />);
    expect(document.querySelector('.animate-spin')).toBeTruthy();
  });

  it('exibe mensagem de erro quando falha ao carregar', async () => {
    mockFetchJson({ error: 'Erro ao carregar partida' }, false, 500);
    render(<ScoringPage />);
    await waitFor(() => expect(screen.getByText('Erro ao carregar partida')).toBeInTheDocument());
  });

  it('renderiza header, scoreboard, action bar, player cards, badges e controles', async () => {
    mockFetchJson(mockMatchData);
    render(<ScoringPage />);
    await waitFor(() => expect(screen.getByAltText('RKT Tennis')).toBeInTheDocument());
    expect(screen.getByTestId('scoreboard-card')).toBeInTheDocument();
    expect(screen.getByTestId('action-bar')).toBeInTheDocument();
    expect(screen.getByTestId('player-card-player1')).toHaveTextContent('Player 1');
    expect(screen.getByTestId('player-card-player2')).toHaveTextContent('Player 2');
    expect(screen.getByText('Voltar')).toBeInTheDocument();
    expect(screen.getByText('A−')).toBeInTheDocument();
    expect(screen.getByText('A+')).toBeInTheDocument();
    expect(screen.getByText('Edit')).toBeInTheDocument();
    expect(screen.getByTestId('sync-status')).toBeInTheDocument();
    expect(screen.getByTestId('context-badges')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair da partida' })).toBeInTheDocument();
    expect(screen.queryByTestId('annotation-session-panel')).not.toBeInTheDocument();
  });

  it('exibe banner e botões quando a partida está finalizada', async () => {
    mockFetchJson(mockMatchDataFinished);
    render(<ScoringPage />);
    await waitFor(() => expect(screen.getByText('Partida encerrada!')).toBeInTheDocument());
    expect(screen.getByText(/Ver relatório/)).toBeInTheDocument();
    expect(screen.getByText(/Salvar e sair/)).toBeInTheDocument();
  });
});
