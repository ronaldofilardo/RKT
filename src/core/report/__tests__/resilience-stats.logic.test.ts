import { computeResilienceStats } from '../resilience-stats.logic';
import type { TimelinePoint } from '@/core/scoring/types';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    server: 'player1',
    receiver: 'player2',
    serverScore: '0',
    receiverScore: '0',
    setNumber: 1,
    gameNumber: 1,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    winner: 'PLAYER_1',
    isBreakPoint: false,
    isGamePoint: false,
    isSetPoint: false,
    isMatchPoint: false,
    isTiebreak: false,
    type: 'WINNER',
    firstServeIn: true,
    isSecondServe: false,
    secondServeIn: false,
    rallyLength: 2,
    ...overrides,
  };
}

describe('computeResilienceStats', () => {
  it('retorna null quando não há break points nem game balls no saque', () => {
    const pts = [makePoint({ gameScore: { player1: 1, player2: 1 } })];
    const result = computeResilienceStats(pts, 1, 'BEST_OF_3');
    expect(result.gameBallsTotal).toBe(0);
    expect(result.gameBallsWon).toBe(0);
    expect(result.resiliencePct).toBeNull();
  });

  it('soma BP salvos + game balls convertidos e ignora FAULT_FIRST', () => {
    const pts = [
      makePoint({ pointNumber: 1, type: 'FAULT_FIRST', gameScore: { player1: 3, player2: 0 }, winner: 'PLAYER_2' }),
      makePoint({ pointNumber: 2, gameScore: { player1: 3, player2: 0 }, winner: 'PLAYER_1' }),
      makePoint({ pointNumber: 3, gameScore: { player1: 2, player2: 3 }, isBreakPoint: true, winner: 'PLAYER_1' }),
      makePoint({ pointNumber: 4, gameScore: { player1: 3, player2: 1 }, winner: 'PLAYER_2' }),
    ];
    const result = computeResilienceStats(pts, 1, 'BEST_OF_3');
    expect(result.gameBallsTotal).toBe(2);
    expect(result.gameBallsWon).toBe(1);
    expect(result.resiliencePct).toBeCloseTo((2 / 3) * 100, 1);
  });

  it('deduplica No-Ad 40-40 para contar uma única vez', () => {
    const pts = [
      makePoint({ pointNumber: 1, gameIsDeuce: true, gameScore: { player1: 3, player2: 3 }, winner: 'PLAYER_1' }),
    ];
    const result = computeResilienceStats(pts, 1, 'BEST_OF_3_NO_AD');
    expect(result.gameBallsTotal).toBe(1);
    expect(result.gameBallsWon).toBe(1);
    expect(result.resiliencePct).toBe(100);
  });

  it('inclui game ball do sacador em tie-break', () => {
    const pts = [
      makePoint({ pointNumber: 1, isTiebreak: true, gameScore: { player1: 6, player2: 4 }, winner: 'PLAYER_1' }),
      makePoint({ pointNumber: 2, isTiebreak: true, gameScore: { player1: 6, player2: 5 }, winner: 'PLAYER_2' }),
    ];
    const result = computeResilienceStats(pts, 1, 'BEST_OF_3');
    expect(result.gameBallsTotal).toBe(2);
    expect(result.gameBallsWon).toBe(1);
    expect(result.resiliencePct).toBe(50);
  });
});
