import { computeHeatmapData } from '../heatmap-stats.logic';
import type { TimelinePoint } from '@/core/scoring/types';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    server: 'player1',
    winner: 'PLAYER_1',
    type: 'WINNER',
    isFirstServe: false,
    isSecondServe: true,
    gameScore: { player1: 15, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    setNumber: 1,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 3,
    rallyDetails: null,
    pointDetails: {} as TimelinePoint['pointDetails'],
    ...overrides,
  };
}

describe('computeHeatmapData — quique do 1º saque (FAULT_FIRST)', () => {
  it('emite spot FAULT_FIRST atribuído ao sacador com campos mapeados em português', () => {
    const pt = makePoint({
      server: 'player2',
      winner: 'PLAYER_1',
      firstFault: {
        errorType: 'out',
        serveEffect: 'slice',
        direction: 'aberto',
        courtZone: { x: 25, y: 80, side: 'receiver' },
      },
    });

    const hm = computeHeatmapData([pt]);
    expect(hm.total).toBe(1);
    expect(hm.player1).toHaveLength(0);
    expect(hm.player2).toEqual([
      {
        x: 25,
        y: 80,
        side: 'receiver',
        courtScope: 'target',
        courtSide: 'ad',
        pointType: 'FAULT_FIRST',
        situacao: 'saque',
        golpe: 'saque',
        direcao: 'aberto',
        efeito: 'slice',
      },
    ]);
  });

  it('emite 2 spots independentes quando ponto tem 1ª falta e desfecho com quique', () => {
    const pt = makePoint({
      server: 'player1',
      winner: 'PLAYER_1',
      type: 'WINNER',
      firstFault: {
        errorType: 'net',
        courtZone: { x: 50, y: 12, side: 'server' },
      },
      rallyDetails: { courtZone: { x: 70, y: 60, side: 'receiver' }, golpe: 'fh' } as never,
    });

    const hm = computeHeatmapData([pt]);
    expect(hm.total).toBe(2);
    expect(hm.player1.map((s) => s.pointType)).toEqual(['FAULT_FIRST', 'WINNER']);
    expect(hm.player1[0]).toMatchObject({ side: 'server', courtScope: 'own', situacao: 'saque', golpe: 'saque' });
    expect(hm.player1[1]).toMatchObject({ side: 'receiver', courtScope: 'target', golpe: 'fh' });
  });
});
