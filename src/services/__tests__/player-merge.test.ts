jest.mock('@/lib/prisma', () => {
  const mock: Record<string, any> = {
    $queryRaw: jest.fn().mockResolvedValue([]),
    player: { findUnique: jest.fn(), update: jest.fn() },
    match: { findMany: jest.fn(), update: jest.fn() },
    pointLog: { updateMany: jest.fn(), findMany: jest.fn(), update: jest.fn() },
    matchScoreEdit: { findMany: jest.fn(), update: jest.fn() },
    matchAnnotationSession: { findMany: jest.fn(), update: jest.fn() },
    playerCT: { findMany: jest.fn(), deleteMany: jest.fn(), updateMany: jest.fn() },
    coachAthleteLink: { findMany: jest.fn(), deleteMany: jest.fn(), updateMany: jest.fn() },
    athleteClaim: { updateMany: jest.fn() },
  };
  mock.$transaction = jest.fn(async (cb: (tx: Record<string, any>) => unknown) => cb(mock));
  return { prisma: mock };
});
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: jest.fn().mockResolvedValue({}),
}));

import { prisma } from '@/lib/prisma';
import { writeAuditLog } from '@/services/audit-log.service';
import { mergePlayers } from '../player-merge.logic';

const p = prisma as any;
const mockWriteAuditLog = writeAuditLog as jest.MockedFunction<any>;

describe('player-merge.logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    p.$transaction.mockImplementation(async (cb: (tx: Record<string, any>) => unknown) => cb(prisma));
    p.match.findMany.mockResolvedValue([]);
    p.pointLog.findMany.mockResolvedValue([]);
    p.matchScoreEdit.findMany.mockResolvedValue([]);
    p.matchAnnotationSession.findMany.mockResolvedValue([]);
    p.playerCT.findMany.mockResolvedValue([]);
    p.coachAthleteLink.findMany.mockResolvedValue([]);
  });

  it('faz deep merge reescrevendo Match, PointLog, JSONs, vínculos sem duplicar e auditLog', async () => {
    p.player.findUnique
      .mockResolvedValueOnce({ id: 'source-1', name: 'Fonte', mergedIntoId: null })
      .mockResolvedValueOnce({ id: 'target-1', name: 'Alvo', mergedIntoId: null });
    p.match.findMany.mockResolvedValueOnce([
      {
        id: 'm-1', state: 'FINISHED', player1Id: 'source-1', player2Id: 'other-1',
        player1PartnerId: null, player2PartnerId: null, initialServerId: 'source-1', winnerId: 'source-1',
        doublesSetup: { serveOrder: ['source-1', 'other-1'] },
        scoreState: { history: [{ winnerId: 'source-1' }] },
        annotationSessions: [],
      },
    ]);
    p.pointLog.findMany.mockResolvedValueOnce([
      { id: 'pt-1', annotations: { hitterId: 'source-1', receiverId: 'other-1' } },
    ]);
    p.playerCT.findMany.mockResolvedValueOnce([{ ctId: 'ct-dup' }]);
    p.coachAthleteLink.findMany.mockResolvedValueOnce([{ coachUserId: 'coach-dup' }]);

    const result = await mergePlayers({ sourceId: 'source-1', targetId: 'target-1', actorUserId: 'u-admin' });

    expect(result).toEqual({
      sourceId: 'source-1', targetId: 'target-1', mergedIntoId: 'target-1', rewrittenMatches: 1,
    });
    expect(p.$queryRaw).toHaveBeenCalledTimes(1);
    expect(p.match.update).toHaveBeenCalledWith({
      where: { id: 'm-1' },
      data: {
        player1Id: 'target-1', player2Id: 'other-1', player1PartnerId: null, player2PartnerId: null,
        initialServerId: 'target-1', winnerId: 'target-1',
        doublesSetup: { serveOrder: ['target-1', 'other-1'] },
        scoreState: { history: [{ winnerId: 'target-1' }] },
        version: { increment: 1 },
      },
    });
    expect(p.pointLog.updateMany).toHaveBeenCalledWith({ where: { winnerId: 'source-1' }, data: { winnerId: 'target-1' } });
    expect(p.pointLog.updateMany).toHaveBeenCalledWith({ where: { serverId: 'source-1' }, data: { serverId: 'target-1' } });
    expect(p.pointLog.update).toHaveBeenCalledWith({
      where: { id: 'pt-1' },
      data: { annotations: { hitterId: 'target-1', receiverId: 'other-1' } },
    });
    expect(p.playerCT.deleteMany).toHaveBeenCalledWith({ where: { playerId: 'source-1', ctId: { in: ['ct-dup'] } } });
    expect(p.playerCT.updateMany).toHaveBeenCalledWith({ where: { playerId: 'source-1' }, data: { playerId: 'target-1' } });
    expect(p.coachAthleteLink.deleteMany).toHaveBeenCalledWith({
      where: { playerId: 'source-1', coachUserId: { in: ['coach-dup'] } },
    });
    expect(p.player.update).toHaveBeenCalledWith({
      where: { id: 'source-1' },
      data: { mergedIntoId: 'target-1', poolVisible: false },
    });
    expect(mockWriteAuditLog).toHaveBeenCalledTimes(1);
  });

  it('bloqueia merge quando há partida IN_PROGRESS ou sessão ativa', async () => {
    p.player.findUnique
      .mockResolvedValueOnce({ id: 'source-1', name: 'Fonte', mergedIntoId: null })
      .mockResolvedValueOnce({ id: 'target-1', name: 'Alvo', mergedIntoId: null });
    p.match.findMany.mockResolvedValueOnce([
      {
        id: 'm-live', state: 'IN_PROGRESS', player1Id: 'source-1', player2Id: 'other-1',
        player1PartnerId: null, player2PartnerId: null, initialServerId: null, winnerId: null,
        doublesSetup: null, scoreState: null, annotationSessions: [],
      },
    ]);

    await expect(mergePlayers({ sourceId: 'source-1', targetId: 'target-1', actorUserId: 'u-admin' }))
      .rejects.toThrow('MERGE_MATCH_IN_PROGRESS');
    expect(p.match.update).not.toHaveBeenCalled();
  });

  it('bloqueia merge em caso de auto-colisão na mesma partida', async () => {
    p.player.findUnique
      .mockResolvedValueOnce({ id: 'source-1', name: 'Fonte', mergedIntoId: null })
      .mockResolvedValueOnce({ id: 'target-1', name: 'Alvo', mergedIntoId: null });
    p.match.findMany.mockResolvedValueOnce([
      {
        id: 'm-dup', state: 'FINISHED', player1Id: 'source-1', player2Id: 'target-1',
        player1PartnerId: null, player2PartnerId: null, initialServerId: null, winnerId: null,
        doublesSetup: null, scoreState: null, annotationSessions: [],
      },
    ]);

    await expect(mergePlayers({ sourceId: 'source-1', targetId: 'target-1', actorUserId: 'u-admin' }))
      .rejects.toThrow('MERGE_SELF_COLLISION');
  });

  it('lança erro para SAME_PLAYER, PLAYER_NOT_FOUND e ALREADY_MERGED', async () => {
    await expect(mergePlayers({ sourceId: 'mesmo', targetId: 'mesmo', actorUserId: 'u-admin' }))
      .rejects.toThrow('SAME_PLAYER');

    p.player.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce({ id: 't', mergedIntoId: null });
    await expect(mergePlayers({ sourceId: 'missing', targetId: 't', actorUserId: 'u-admin' }))
      .rejects.toThrow('PLAYER_NOT_FOUND');

    p.player.findUnique
      .mockResolvedValueOnce({ id: 's', mergedIntoId: 'other' })
      .mockResolvedValueOnce({ id: 't', mergedIntoId: null });
    await expect(mergePlayers({ sourceId: 's', targetId: 't', actorUserId: 'u-admin' }))
      .rejects.toThrow('ALREADY_MERGED');
  });
});
