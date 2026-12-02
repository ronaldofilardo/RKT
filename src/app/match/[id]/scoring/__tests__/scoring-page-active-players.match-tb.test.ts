import { resolveActivePlayers } from '../scoring-page-active-players.logic';
import type { ScoringState } from '@/core/scoring/types';
import type { ScoringPageState } from '../useScoringPageState';

const doublesMatch = {
  format: 'MATCH_TB_10',
  matchType: 'DOUBLES',
  initialServerId: 'p1',
  player1: { id: 'p1', name: 'A1' },
  player1Partner: { id: 'p1p', name: 'A2' },
  player2: { id: 'p2', name: 'B1' },
  player2Partner: { id: 'p2p', name: 'B2' },
} as unknown as ScoringPageState['match'];

function makeMtState(p1Pts: number, p2Pts: number, server: 'player1' | 'player2'): ScoringState {
  return {
    sets: [{ player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: p1Pts, player2: p2Pts } }],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server,
    isFinished: false,
    winner: null,
    setsWon: { player1: 0, player2: 0 },
    startedAt: 1,
    secondServe: false,
    doubles: {
      serveOrder: { player1: ['p1', 'p1p'], player2: ['p2', 'p2p'] },
      serveIndex: { player1: 0, player2: 0 },
      receiveDeuce: { player1: 'p1', player2: 'p2' },
    },
  };
}

describe('resolveActivePlayers — alternância de sacador em MATCH_TB_10 de duplas', () => {
  it.each([
    [0, 0, 'player1', 'p1'],
    [1, 0, 'player2', 'p2'],
    [1, 1, 'player2', 'p2'],
    [2, 1, 'player1', 'p1p'],
    [3, 1, 'player1', 'p1p'],
    [3, 2, 'player2', 'p2p'],
  ] as const)('placar %ix%i (%s) retorna sacador %s', (p1, p2, server, expectedServerId) => {
    const { activeServerId } = resolveActivePlayers(makeMtState(p1, p2, server), doublesMatch);
    expect(activeServerId).toBe(expectedServerId);
  });
});
