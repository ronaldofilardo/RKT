import { NextRequest } from 'next/server';

const mockPointFindFirst = jest.fn();
const mockPointUpdate = jest.fn();
const mockMatchFindUnique = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    pointLog: {
      findFirst: (...args: unknown[]) => mockPointFindFirst(...args),
      update: (...args: unknown[]) => mockPointUpdate(...args),
    },
    match: {
      findUnique: (...args: unknown[]) => mockMatchFindUnique(...args),
    },
  },
}));
jest.mock('@/lib/match-events', () => ({ emitMatchEvent: jest.fn() }));
jest.mock('@/lib/logger', () => ({ logger: { error: jest.fn(), warn: jest.fn(), log: jest.fn() } }));

import { MatchScoreStateSchema, FinishMatchInputSchema, PointFlowInputSchema } from '@/schemas/contracts';
import { buildTransitionUpdateData } from '@/services/match-service-operations.logic';
import { patchPointAnnotations } from '../point/[pointId]/point-annotations-patch.logic';
import { validateSinglesActors } from '../point/route-actors-singles.logic';

describe('Onda 2 Fatia 4 — Contratos Zod, winnerId e PATCH /point', () => {
  beforeEach(() => jest.clearAllMocks());

  it('preserva singlesServerLocked em MatchScoreStateSchema e aceita null/envelope em FinishMatchInputSchema', () => {
    const stateRes = MatchScoreStateSchema.parse({
      sets: [{ player1: 1, player2: 0, isTiebreak: false, tiebreakScore: null }],
      currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
      server: 'player1', isFinished: false, winner: null, singlesServerLocked: true,
    });
    expect(stateRes.singlesServerLocked).toBe(true);

    expect(FinishMatchInputSchema.safeParse({ reason: 'COMPLETED', scoreState: null }).success).toBe(true);
    expect(FinishMatchInputSchema.safeParse({ reason: 'COMPLETED', scoreState: { state: stateRes, history: [] } }).success).toBe(true);
    expect(PointFlowInputSchema.safeParse({ winnerId: 'p1', serverId: 'p1', type: 'WINNER', rallyLength: -1 }).success).toBe(false);
  });

  it('buildTransitionUpdateData preenche winnerId ao transicionar para FINISHED', () => {
    const data = buildTransitionUpdateData(
      'FINISHED', undefined,
      { state: { winner: 'player2' }, history: [] },
      { player1Id: 'p1', player2Id: 'p2', scoreState: null },
    );
    expect(data.winnerId).toBe('p2');
    expect(data.finishedAt).toBeInstanceOf(Date);
  });

  it('patchPointAnnotations sincroniza PointLog.type apenas quando rallyDetails.tipo muda', async () => {
    mockPointFindFirst.mockResolvedValue({ id: 'pt-1', matchId: 'm1', annotations: { rallyDetails: { tipo: 'winner' } } });
    mockPointUpdate.mockResolvedValue({ id: 'pt-1', annotations: {} });

    const noteReq = new NextRequest('http://localhost/api/matches/m1/point/pt-1', {
      method: 'PATCH',
      body: JSON.stringify({ annotations: { note: 'obs' } }),
    });
    await patchPointAnnotations(noteReq, { params: Promise.resolve({ id: 'm1', pointId: 'pt-1' }) });
    expect(mockPointUpdate).toHaveBeenCalledWith(expect.objectContaining({ data: { annotations: expect.any(Object) } }));

    const tipoReq = new NextRequest('http://localhost/api/matches/m1/point/pt-1', {
      method: 'PATCH',
      body: JSON.stringify({ annotations: { rallyDetails: { tipo: 'erro_nao_forcado' } } }),
    });
    await patchPointAnnotations(tipoReq, { params: Promise.resolve({ id: 'm1', pointId: 'pt-1' }) });
    expect(mockPointUpdate).toHaveBeenLastCalledWith(expect.objectContaining({ data: expect.objectContaining({ type: 'UNFORCED_ERROR' }) }));
  });

  it('validateSinglesActors rejeita serverId que não pertence à partida', () => {
    expect(() =>
      validateSinglesActors({
        matchId: 'm1',
        match: { player1Id: 'p1', player2Id: 'p2' },
        data: { winnerId: 'p1', serverId: 'intruder', type: 'WINNER' },
        engine: {} as any,
      }),
    ).toThrow('Sacador não pertence a esta partida');
  });
});
