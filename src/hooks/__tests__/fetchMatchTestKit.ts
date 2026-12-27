import type { useScoringHandlers } from '@/hooks/useScoringHandlers';
import type { ScoreboardUIState } from '@/hooks/useScoreboardUIState';

export function createMockScoringEngineModule() {
  const makeInstance = () => {
    const instance: any = {};
    instance.getState = jest.fn().mockReturnValue({
      sets: [],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
      server: 'player1',
      isFinished: false,
      winner: null,
      setsWon: { player1: 0, player2: 0 },
      startedAt: null,
      secondServe: false,
    });
    instance.applyPoint = jest.fn();
    instance.isFinished = jest.fn().mockReturnValue(false);
    instance.getPointHistory = jest.fn().mockReturnValue([]);
    instance.restorePointHistory = jest.fn();
    return instance;
  };
  const MockScoringEngine: any = jest.fn().mockImplementation(function (this: any) {
    Object.assign(this, makeInstance());
  });
  MockScoringEngine.fromSerialized = jest.fn(() => {
    const instance = makeInstance();
    instance.restorePointHistory.mockImplementation((history: any[]) => {
      instance.getPointHistory.mockReturnValue(history);
    });
    return instance;
  });
  return { ScoringEngine: MockScoringEngine };
}

export function createMockContext(overrides: Partial<Parameters<typeof useScoringHandlers>[0]> = {}) {
  const match = {
    id: 'match-1',
    format: 'BEST_OF_3',
    player1: { id: 'p1', name: 'Player 1' },
    player2: { id: 'p2', name: 'Player 2' },
    initialServerId: 'p1',
    scoreState: null,
    state: 'IN_PROGRESS',
  };

  const defaultServeErrorState: ScoreboardUIState = {
    serveStep: 'none',
    pendingServeError: null,
    firstFaultDetail: null,
    isServeEffectModalOpen: false,
  };

  return {
    matchId: 'match-1',
    match,
    isOnline: true,
    enqueue: jest.fn().mockResolvedValue(undefined),
    engineRef: { current: null as any },
    tokenRef: { current: 'test-token' },
    modalParamsRef: { current: {} },
    openRef: { current: jest.fn() },
    pointSequenceRef: { current: 0 },
    serveErrorState: defaultServeErrorState,
    setMatch: jest.fn(),
    setScoreState: jest.fn(),
    setIsLoading: jest.fn(),
    setError: jest.fn(),
    setSetupLoading: jest.fn(),
    setPointsHistory: jest.fn(),
    setShowFinishedBanner: jest.fn(),
    closeServeErrorModal: jest.fn(),
    setFirstServeError: jest.fn(),
    clearFirstServeError: jest.fn(),
    setServeStep: jest.fn(),
    open: jest.fn(),
    close: jest.fn(),
    closeAll: jest.fn(),
    isProcessingRef: { current: false },
    debounceTimerRef: { current: null },
    ...overrides,
  };
}

export const baseMatchData = {
  id: 'match-1',
  format: 'BEST_OF_3',
  player1: { id: 'p1', name: 'Player 1' },
  player2: { id: 'p2', name: 'Player 2' },
  initialServerId: 'p1',
  scoreState: null,
  state: 'IN_PROGRESS',
};

export const historyMatchData = {
  id: 'match-1',
  format: 'BEST_OF_3',
  player1: { id: 'p1', name: 'Player 1' },
  player2: { id: 'p2', name: 'Player 2' },
  initialServerId: 'p1',
  scoreState: {
    sets: [{ player1: 1, player2: 0, isTiebreak: false, tiebreakScore: null }],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server: 'player1',
    isFinished: false,
    winner: null,
    setsWon: { player1: 1, player2: 0 },
  },
  state: 'IN_PROGRESS',
  version: 3,
};
