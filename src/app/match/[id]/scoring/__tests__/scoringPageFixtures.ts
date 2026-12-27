export const mockMatchData = {
  id: 'test-match-id',
  format: 'BEST_OF_3',
  player1: { id: 'p1', name: 'Player 1' },
  player2: { id: 'p2', name: 'Player 2' },
  initialServerId: 'p1',
  scoreState: {
    sets: [{ player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null }],
    currentGame: { player1: 30, player2: 15, isDeuce: false, advantage: null, secondServe: false },
    server: 'player1',
    setsWon: { player1: 1, player2: 0 },
    isFinished: false,
    winner: null,
    startedAt: Date.now(),
    secondServe: false,
  },
  state: 'IN_PROGRESS',
  sportType: 'TENNIS',
  courtType: 'CLAY',
  version: 1,
  _count: { pointLog: 10 },
};

export const mockMatchDataFinished = {
  ...mockMatchData,
  scoreState: {
    ...mockMatchData.scoreState,
    sets: [
      { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
      { player1: 6, player2: 3, isTiebreak: false, tiebreakScore: null },
    ],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    setsWon: { player1: 2, player2: 0 },
    isFinished: true,
    winner: 'player1',
  },
};

export const mockMatchDataNoInitialServer = {
  ...mockMatchData,
  initialServerId: undefined,
  scoreState: undefined,
};

export function mockFetchJson(payload: unknown, ok = true, status = 200) {
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok, status, json: () => Promise.resolve(payload), headers: new Map() } as unknown as Response),
  ) as jest.Mock;
}

export function createModalStack(activeModal: string | null = null, open = jest.fn()) {
  return {
    activeModal,
    modalParams: {} as Record<string, string>,
    open,
    close: jest.fn(),
    closeAll: jest.fn(),
    replace: jest.fn(),
  };
}
