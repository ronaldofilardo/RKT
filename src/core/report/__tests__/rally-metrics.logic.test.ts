import { computeRallyMetrics } from '../rally-metrics.logic';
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
    rallyLength: 3,
    ...overrides,
  };
}

describe('computeRallyMetrics', () => {
  it('calcula W/T por faixa de duração para cada jogador em todos os pontos', () => {
    const pts = [
      makePoint({ pointNumber: 1, winner: 'PLAYER_1', rallyLength: 2, rallyDetails: { duracao: 'opcao_1' } as any }),
      makePoint({ pointNumber: 2, winner: 'PLAYER_2', rallyLength: 4, rallyDetails: { duracao: 'opcao_1' } as any }),
      makePoint({ pointNumber: 3, winner: 'PLAYER_1', rallyLength: 6, rallyDetails: { duracao: 'opcao_2' } as any }),
      makePoint({ pointNumber: 4, winner: 'PLAYER_2', rallyLength: 10, rallyDetails: { duracao: 'opcao_3' } as any }),
    ];

    const p1 = computeRallyMetrics(pts, 'PLAYER_1');
    const p2 = computeRallyMetrics(pts, 'PLAYER_2');

    expect(p1.rallyLengthDistribution).toEqual({ short: 2, medium: 1, long: 1 });
    expect(p1.rallyWonByCategory).toEqual({
      shortWon: 1, shortTotal: 2, mediumWon: 1, mediumTotal: 1, longWon: 0, longTotal: 1,
    });
    expect(p2.rallyWonByCategory).toEqual({
      shortWon: 1, shortTotal: 2, mediumWon: 0, mediumTotal: 1, longWon: 1, longTotal: 1,
    });
  });
});
