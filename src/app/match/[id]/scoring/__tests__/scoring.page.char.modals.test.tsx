/** @jest-environment jsdom */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ScoringPage from '@/app/match/[id]/scoring/page';
import { createModalStack, mockFetchJson, mockMatchData, mockMatchDataNoInitialServer } from './scoringPageFixtures';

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
jest.mock('@/components/scoring/PlayerCard', () => ({ PlayerCard: () => <div data-testid="player-card" /> }));
jest.mock('@/components/scoring/ContextBadges', () => ({ ContextBadges: () => <div data-testid="context-badges" /> }));
jest.mock('@/components/scoring/ScoreboardCard', () => ({ ScoreboardCard: () => <div data-testid="scoreboard-card" /> }));
jest.mock('@/components/scoring/ActionBar', () => ({ ActionBar: () => <div data-testid="action-bar" /> }));
jest.mock('@/components/scoring/SetupModal', () => ({ SetupModal: () => <div data-testid="setup-modal" /> }));
jest.mock('@/components/scoring/UndoConfirmModal', () => ({ UndoConfirmModal: () => <div data-testid="undo-modal" /> }));
jest.mock('@/components/scoring/PointDetailsModal', () => ({ PointDetailsModal: () => <div data-testid="point-details-modal" /> }));
jest.mock('@/components/scoring/EditScoreModal', () => ({ EditScoreModal: () => <div data-testid="edit-score-modal" /> }));
jest.mock('@/components/scoring/CourtBackground', () => ({ __esModule: true, default: () => <div data-testid="court-background" /> }));
jest.mock('@/components/scoring/AnnotationSessionPanel', () => ({ AnnotationSessionPanel: () => <div data-testid="annotation-session-panel" /> }));

describe('ScoringPage — modais', () => {
  beforeEach(() => { jest.clearAllMocks(); sessionStorage.clear(); mockModalStack = createModalStack(); });

  it('exibe SetupModal quando activeModal=setup sem initialServerId', async () => {
    mockFetchJson(mockMatchDataNoInitialServer);
    mockModalStack = createModalStack('setup');
    render(<ScoringPage />);
    await waitFor(() => expect(screen.getByTestId('setup-modal')).toBeInTheDocument());
  });

  it('abre setup automaticamente quando partida carrega sem initialServerId', async () => {
    mockFetchJson(mockMatchDataNoInitialServer);
    const openMock = jest.fn();
    mockModalStack = createModalStack(null, openMock);
    render(<ScoringPage />);
    await waitFor(() => expect(openMock).toHaveBeenCalledWith('setup'));
  });

  it.each([
    ['undo', 'undo-modal'],
    ['edit-score', 'edit-score-modal'],
    ['point-details', 'point-details-modal'],
  ])('exibe %s quando activeModal=%s', async (modal, testId) => {
    mockFetchJson(mockMatchData);
    mockModalStack = createModalStack(modal);
    render(<ScoringPage />);
    await waitFor(() => expect(screen.getByTestId(testId)).toBeInTheDocument());
  });
});
