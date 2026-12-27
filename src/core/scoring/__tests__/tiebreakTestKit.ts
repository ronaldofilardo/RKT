import type { ScoringState, ScoringEngineConfig, SetScore } from '../types';

export function createBaseState(overrides: Partial<ScoringState> = {}): ScoringState {
  return {
    sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 0, player2: 0 } }],
    currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null, secondServe: false },
    server: 'player1',
    isFinished: false,
    winner: null,
    setsWon: { player1: 0, player2: 0 },
    startedAt: null,
    secondServe: false,
    ...overrides,
  };
}

export function createConfig(overrides: Partial<ScoringEngineConfig> = {}): ScoringEngineConfig {
  return {
    format: 'BEST_OF_3',
    player1Id: 'p1',
    player2Id: 'p2',
    initialServerId: 'p1',
    ...overrides,
  };
}

export function makeSet(overrides: Partial<SetScore> = {}): SetScore {
  return { player1: 6, player2: 6, isTiebreak: false, tiebreakScore: null, ...overrides };
}
