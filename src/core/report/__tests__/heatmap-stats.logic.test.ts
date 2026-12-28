import { computeHeatmapData, HEATMAP_MIN_POINTS } from '../heatmap-stats.logic';
import type { TimelinePoint } from '@/core/scoring/types';

const HM_MIN = HEATMAP_MIN_POINTS;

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

const zone = { x: 40, y: 70, side: 'receiver' as const };

describe('computeHeatmapData', () => {
  it('retorna vazio e invisible sem piques marcados', () => {
    const hm = computeHeatmapData([makePoint(), makePoint({ pointNumber: 2 })]);
    expect(hm.total).toBe(0);
    expect(hm.points).toEqual([]);
    expect(hm.visible).toBe(false);
  });

  it('fica invisível abaixo do mínimo de marcas', () => {
    const pts = [1, 2].map((n) =>
      makePoint({ pointNumber: n, rallyDetails: { courtZone: zone } as never }),
    );
    const hm = computeHeatmapData(pts);
    expect(hm.total).toBe(2);
    expect(hm.visible).toBe(false);
  });

  it('atribui ACE/WINNER ao vencedor e erros ao autor do erro (perdedor)', () => {
    const pts = [
      makePoint({ pointNumber: 1, type: 'WINNER', winner: 'PLAYER_1', rallyDetails: { courtZone: zone, golpe: 'fh', direcao: 'cruzada' } as never }),
      makePoint({ pointNumber: 2, type: 'UNFORCED_ERROR', winner: 'PLAYER_1', rallyDetails: { courtZone: { ...zone, x: 10 }, golpe: 'bh' } as never }),
      makePoint({ pointNumber: 3, type: 'ACE', winner: 'PLAYER_2', rallyDetails: { courtZone: { ...zone, y: 90 } } as never }),
      makePoint({ pointNumber: 4, type: 'DOUBLE_FAULT', winner: 'PLAYER_2', rallyDetails: { courtZone: { ...zone, x: 20 } } as never }),
    ];
    const hm = computeHeatmapData(pts);

    expect(hm.visible).toBe(true);
    expect(hm.total).toBe(4);
    expect(hm.player1).toHaveLength(2);
    expect(hm.player1.map((s) => s.pointType)).toEqual(['WINNER', 'DOUBLE_FAULT']);
    expect(hm.player1[0]).toMatchObject({ golpe: 'fh', direcao: 'cruzada' });
    expect(hm.player2).toHaveLength(2);
    expect(hm.player2.map((s) => s.pointType)).toEqual(['UNFORCED_ERROR', 'ACE']);
  });

  it('lê courtZone e detalhes de rawAnnotations.rallyDetails quando rallyDetails está ausente', () => {
    const pts = [1, 2, 3].map((n) =>
      makePoint({
        pointNumber: n,
        rallyDetails: null,
        rawAnnotations: { rallyDetails: { courtZone: zone, situacao: 'fundo', efeito: 'topspin' } },
      }),
    );
    const hm = computeHeatmapData(pts);
    expect(hm.total).toBe(HM_MIN);
    expect(hm.visible).toBe(true);
    expect(hm.points[0]).toMatchObject({ ...zone, pointType: 'WINNER', situacao: 'fundo', efeito: 'topspin' });
  });

  it('deriva courtScope target vs own e usa targetSide quando side está ausente', () => {
    const pts = [
      makePoint({ pointNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'WINNER', rallyDetails: { courtZone: { x: 10, y: 10 } } as never }),
      makePoint({ pointNumber: 2, server: 'player1', winner: 'PLAYER_2', type: 'WINNER', rallyDetails: { courtZone: { x: 20, y: 20 } } as never }),
      makePoint({ pointNumber: 3, server: 'player1', winner: 'PLAYER_2', type: 'DOUBLE_FAULT', rallyDetails: { courtZone: { x: 30, y: 30, side: 'server' } } as never }),
      makePoint({ pointNumber: 4, rallyDetails: { courtZone: { x: 'a', y: 10 } } as never }),
      makePoint({ pointNumber: 5, rallyDetails: { courtZone: null } as never }),
    ];
    const hm = computeHeatmapData(pts);
    expect(hm.total).toBe(3);
    expect(hm.points[0]).toMatchObject({ side: 'receiver', courtScope: 'target' });
    expect(hm.points[1]).toMatchObject({ side: 'server', courtScope: 'target' });
    expect(hm.points[2]).toMatchObject({ side: 'server', courtScope: 'own' });
  });
});
