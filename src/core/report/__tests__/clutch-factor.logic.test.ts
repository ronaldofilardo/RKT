import type { TimelinePoint } from '@/core/scoring/types';
import { evaluateClutchFactor } from '../clutch-factor.logic';
import { computeDecisivePressurePoints } from '../pressure-clutch-points.logic';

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
    rallyLength: 3,
    ...overrides,
  };
}

describe('evaluateClutchFactor', () => {
  it('retorna amostra insuficiente quando há menos de 5 pontos decisivos ou sem pontos ganhos', () => {
    const lowSample = evaluateClutchFactor(75, 4, 20, 40);
    expect(lowSample.status).toBe('INSUFFICIENT_SAMPLE');
    expect(lowSample.display).toBe('Amostra insuficiente');
    expect(lowSample.index).toBeNull();

    const zeroGeneral = evaluateClutchFactor(50, 6, 0, 40);
    expect(zeroGeneral.status).toBe('INSUFFICIENT_SAMPLE');
    expect(zeroGeneral.index).toBeNull();
  });

  it('identifica jogador clutch quando índice >= 1.10', () => {
    const result = evaluateClutchFactor(60, 5, 25, 50);
    expect(result.status).toBe('CLUTCH');
    expect(result.index).toBeCloseTo(1.2, 2);
    expect(result.display).toBe('1.20');
    expect(result.deltaPp).toBeCloseTo(10, 2);
  });

  it('identifica queda nos decisivos quando índice <= 0.90', () => {
    const result = evaluateClutchFactor(40, 6, 30, 50);
    expect(result.status).toBe('DROP');
    expect(result.index).toBeCloseTo(0.67, 2);
    expect(result.display).toBe('0.67 (Queda)');
    expect(result.deltaPp).toBeCloseTo(-20, 2);
  });

  it('classifica como neutro quando índice está entre 0.90 e 1.10', () => {
    const result = evaluateClutchFactor(53, 6, 25, 50);
    expect(result.status).toBe('NEUTRAL');
    expect(result.index).toBeCloseTo(1.06, 2);
    expect(result.display).toBe('1.06 (Neutro)');
    expect(result.deltaPp).toBeCloseTo(3, 2);
  });
});

describe('computeDecisivePressurePoints', () => {
  it('deduplica BP enfrentado, BP a favor, GP, SP e No-Ad, ignorando FAULT_FIRST', () => {
    const points: TimelinePoint[] = [
      makePoint({ pointNumber: 1, type: 'FAULT_FIRST', gameScore: { player1: 2, player2: 3 }, isBreakPoint: true }),
      makePoint({ pointNumber: 2, server: 'player1', winner: 'PLAYER_1', gameScore: { player1: 2, player2: 3 }, gamesScore: { player1: 4, player2: 5 }, isBreakPoint: true }),
      makePoint({ pointNumber: 3, server: 'player2', winner: 'PLAYER_1', gameScore: { player1: 3, player2: 2 }, isBreakPoint: true }),
      makePoint({ pointNumber: 4, server: 'player1', winner: 'PLAYER_2', gameScore: { player1: 3, player2: 0 } }),
      makePoint({ pointNumber: 5, server: 'player1', winner: 'PLAYER_1', gameScore: { player1: 3, player2: 3 }, gameIsDeuce: true }),
      makePoint({ pointNumber: 6, server: 'player1', winner: 'PLAYER_1', gameScore: { player1: 1, player2: 1 } }),
    ];

    const summary = computeDecisivePressurePoints(points, 1, 'BEST_OF_3_NO_AD');
    expect(summary.total).toBe(4);
    expect(summary.won).toBe(3);
    expect(summary.wonPct).toBeCloseTo(75, 2);
  });
});
