import type { TimelinePoint } from '@/core/scoring/types';
import { buildRibbonItems, resolveBeadLabel } from '../fio-do-jogo-ribbon.logic';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    winner: 'PLAYER_1',
    type: 'WINNER',
    server: 'player1',
    isFirstServe: true,
    isSecondServe: false,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    setNumber: 1,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 2,
    rallyDetails: null,
    isTiebreak: false,
    pointDetails: {} as TimelinePoint['pointDetails'],
    ...overrides,
  };
}

describe('fio-do-jogo-ribbon.logic', () => {
  it('retorna lista vazia quando não há pontos', () => {
    expect(buildRibbonItems([])).toEqual([]);
  });

  it('emite marcador inicial S1 sem divisória de game no mesmo game nem após o último ponto', () => {
    const items = buildRibbonItems([
      makePoint({ pointNumber: 1, gameScore: { player1: 1, player2: 0 } }),
      makePoint({ pointNumber: 2, gameScore: { player1: 2, player2: 0 } }),
    ]);

    expect(items.map((entry) => entry.kind)).toEqual(['set-marker', 'point', 'point']);
    expect(items[0]).toMatchObject({ kind: 'set-marker', label: 'S1', isInitial: true });
  });

  it('emite divisória de game na transição dentro do mesmo set', () => {
    const items = buildRibbonItems([
      makePoint({ pointNumber: 1, gamesScore: { player1: 0, player2: 0 }, gameScore: { player1: 3, player2: 0 } }),
      makePoint({ pointNumber: 2, gamesScore: { player1: 1, player2: 0 }, gameScore: { player1: 0, player2: 0 } }),
    ]);

    expect(items.map((entry) => entry.kind)).toEqual(['set-marker', 'point', 'game-divider', 'point']);
    expect(items[2]).toMatchObject({ kind: 'game-divider', isTiebreakEntry: false });
  });

  it('emite entrada em tiebreak sem divisórias internas entre pontos do tiebreak', () => {
    const items = buildRibbonItems([
      makePoint({ pointNumber: 1, gamesScore: { player1: 5, player2: 6 }, gameScore: { player1: 3, player2: 0 } }),
      makePoint({ pointNumber: 2, gamesScore: { player1: 6, player2: 6 }, gameScore: { player1: 1, player2: 0 }, isTiebreak: true }),
      makePoint({ pointNumber: 3, gamesScore: { player1: 6, player2: 6 }, gameScore: { player1: 2, player2: 0 }, isTiebreak: true }),
    ]);

    expect(items.map((entry) => entry.kind)).toEqual(['set-marker', 'point', 'game-divider', 'point', 'point']);
    expect(items[2]).toMatchObject({ kind: 'game-divider', isTiebreakEntry: true });
  });

  it('emite apenas marcador de set na troca de set sem divisória de game espúria', () => {
    const items = buildRibbonItems([
      makePoint({ pointNumber: 1, setNumber: 1, gamesScore: { player1: 5, player2: 4 }, gameScore: { player1: 3, player2: 0 } }),
      makePoint({ pointNumber: 2, setNumber: 2, gamesScore: { player1: 0, player2: 0 }, gameScore: { player1: 1, player2: 0 } }),
    ]);

    expect(items.map((entry) => entry.kind)).toEqual(['set-marker', 'point', 'set-marker', 'point']);
    expect(items[2]).toMatchObject({ kind: 'set-marker', label: 'S2', isInitial: false });
  });

  it('rotula set iniciado diretamente em match tiebreak como MTB', () => {
    const items = buildRibbonItems([
      makePoint({ pointNumber: 1, setNumber: 3, gamesScore: { player1: 0, player2: 0 }, isTiebreak: true }),
    ]);

    expect(items[0]).toMatchObject({ kind: 'set-marker', label: 'MTB', isInitial: true });
  });

  it.each([
    { type: 'ACE', isBreakPoint: false, expected: 'A' },
    { type: 'WINNER', isBreakPoint: false, expected: 'W' },
    { type: 'DOUBLE_FAULT', isBreakPoint: false, expected: 'DF' },
    { type: 'FAULT_SECOND', isBreakPoint: false, expected: 'DF' },
    { type: 'FORCED_ERROR', isBreakPoint: false, expected: 'EF' },
    { type: 'UNFORCED_ERROR', isBreakPoint: false, expected: 'ENF' },
    { type: 'UNFORCED_ERROR', isBreakPoint: true, expected: 'ENF' },
    { type: '', isBreakPoint: false, expected: '•' },
  ])('resolveBeadLabel mapeia $type (BP=$isBreakPoint) para $expected', ({ type, isBreakPoint, expected }) => {
    expect(resolveBeadLabel(makePoint({ type, isBreakPoint }))).toBe(expected);
  });
});
