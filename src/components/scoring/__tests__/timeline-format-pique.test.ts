import type { TimelinePoint } from '@/core/scoring/types';
import { formatFirstFaultPiqueBadge, formatPiqueBadge } from '../timeline-format-pique.logic';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    server: 'player1',
    winner: 'PLAYER_1',
    type: 'WINNER',
    isFirstServe: true,
    isSecondServe: false,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    setNumber: 1,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 1,
    rallyDetails: null,
    isTiebreak: false,
    pointDetails: {} as TimelinePoint['pointDetails'],
    ...overrides,
  };
}

describe('formatPiqueBadge', () => {
  it('retorna null quando não há courtZone', () => {
    expect(formatPiqueBadge(makePoint())).toBeNull();
  });

  it('classifica bola na quadra do adversário como Alvo', () => {
    const pt = makePoint({
      rallyDetails: { courtZone: { x: 42.5, y: 71, side: 'receiver' } } as unknown as TimelinePoint['rallyDetails'],
    });
    expect(formatPiqueBadge(pt)).toEqual({
      label: 'Alvo',
      title: 'Quique: quadra alvo (adversária) · metade recebedor (42.5%, 71%)',
    });
  });

  it('classifica erro do sacador na própria metade como Própria', () => {
    const pt = makePoint({
      server: 'player1',
      winner: 'PLAYER_2',
      type: 'DOUBLE_FAULT',
      rallyDetails: { courtZone: { x: 50, y: 12, side: 'server' } } as unknown as TimelinePoint['rallyDetails'],
    });
    expect(formatPiqueBadge(pt)).toEqual({
      label: 'Própria',
      title: 'Quique: própria quadra · metade sacador (50%, 12%)',
    });
  });

  it('formatFirstFaultPiqueBadge classifica 1º saque OUT como 1º: Alvo e NET como 1º: Própria', () => {
    expect(formatFirstFaultPiqueBadge(makePoint())).toBeNull();

    const outPt = makePoint({
      firstFault: { errorType: 'out', courtZone: { x: 25, y: 80, side: 'receiver' } },
    });
    expect(formatFirstFaultPiqueBadge(outPt)).toEqual({
      label: '1º: Alvo',
      title: 'Quique 1º saque: quadra alvo (adversária) · metade recebedor (25%, 80%)',
    });

    const netPt = makePoint({
      firstFault: { errorType: 'net', courtZone: { x: 50, y: 10, side: 'server' } },
    });
    expect(formatFirstFaultPiqueBadge(netPt)).toEqual({
      label: '1º: Própria',
      title: 'Quique 1º saque: própria quadra · metade sacador (50%, 10%)',
    });
  });
});
