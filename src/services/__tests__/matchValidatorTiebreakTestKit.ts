import type { ScoringState, SetScore } from '@/core/scoring/types';

export const baseMatchData = {
  format: 'BEST_OF_3_MATCH_TB' as const,
  player1Id: 'player-1',
  player2Id: 'player-2',
  initialServerId: 'player-1',
  state: 'IN_PROGRESS' as const,
};

export function createMatchTbSets(
  player1Tb: number,
  player2Tb: number
): SetScore[] {
  return [
    { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
    { player1: 3, player2: 6, isTiebreak: false, tiebreakScore: null },
    {
      player1: 0,
      player2: 0,
      isTiebreak: true,
      tiebreakScore: { player1: player1Tb, player2: player2Tb },
    },
  ];
}

export function createScoreState(overrides: Partial<ScoringState> = {}): ScoringState {
  return {
    sets: createMatchTbSets(10, 8),
    setsWon: { player1: 1, player2: 2 },
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server: 'player1' as const,
    isFinished: true,
    winner: 'player2' as const,
    startedAt: Date.now(),
    secondServe: false,
    ...overrides,
  };
}
