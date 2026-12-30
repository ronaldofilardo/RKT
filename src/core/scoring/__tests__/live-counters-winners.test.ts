import { computeLiveCounters } from '../live-tactical-insights';
import { hasAnyLiveCounters } from '@/components/scoring/LiveCountersBar';
import type { LiveMatchCounters } from '../live-tactical-insights';
import type { TimelinePoint } from '../types';

function makePoint(overrides: Partial<TimelinePoint>): TimelinePoint {
  return {
    pointNumber: 1,
    winner: 'PLAYER_1',
    type: 'WINNER',
    server: 'player1',
    isFirstServe: true,
    isSecondServe: false,
    gameScore: { player1: 15, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    setNumber: 1,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 3,
    rallyDetails: null,
    pointDetails: {} as unknown as TimelinePoint['pointDetails'],
    ...overrides,
  };
}

function makeEmptyCounters(): LiveMatchCounters {
  return {
    aces: { p1: 0, p2: 0 },
    doubleFaults: { p1: 0, p2: 0 },
    winners: { p1: 0, p2: 0 },
    breakPoints: { p1: { converted: 0, total: 0, pct: 0 }, p2: { converted: 0, total: 0, pct: 0 } },
    breakPointsSaved: { p1: { saved: 0, total: 0, pct: 0 }, p2: { saved: 0, total: 0, pct: 0 } },
    forcedErrors: { p1: 0, p2: 0 },
    unforcedErrors: { p1: 0, p2: 0 },
    totalPointsWon: { p1: 0, p2: 0 },
  };
}

describe('live-counters winners', () => {
  it('retorna winners zerados para lista vazia', () => {
    expect(computeLiveCounters([]).winners).toEqual({ p1: 0, p2: 0 });
  });

  it('conta winners de P1 e P2 sem duplicar aces', () => {
    const points: TimelinePoint[] = [
      makePoint({ type: 'ACE', winner: 'PLAYER_1' }),
      makePoint({ type: 'WINNER', winner: 'PLAYER_1', rallyDetails: { tipo: 'winner' } as TimelinePoint['rallyDetails'] }),
      makePoint({ type: 'WINNER', winner: 'PLAYER_2', rallyDetails: { tipo: 'winner' } as TimelinePoint['rallyDetails'] }),
    ];

    const counters = computeLiveCounters(points);
    expect(counters.aces).toEqual({ p1: 1, p2: 0 });
    expect(counters.winners).toEqual({ p1: 1, p2: 1 });
  });

  it('hasAnyLiveCounters retorna true quando apenas winners > 0', () => {
    const counters = { ...makeEmptyCounters(), winners: { p1: 1, p2: 0 } };
    expect(hasAnyLiveCounters(counters)).toBe(true);
  });

  it('hasAnyLiveCounters retorna false quando apenas breakPoints > 0', () => {
    const counters = {
      ...makeEmptyCounters(),
      breakPoints: { p1: { converted: 0, total: 1, pct: 0 }, p2: { converted: 0, total: 0, pct: 0 } },
    };
    expect(hasAnyLiveCounters(counters)).toBe(false);
  });
});
