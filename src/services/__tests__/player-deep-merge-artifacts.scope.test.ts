import type { Prisma } from '@prisma/client';
import { rewriteMatchArtifactsPlayerId } from '../player-deep-merge-artifacts.logic';

function createFakeTx() {
  return {
    pointLog: {
      updateMany: jest.fn().mockResolvedValue({ count: 0 }),
      findMany: jest.fn().mockResolvedValue([]),
      update: jest.fn(),
    },
    matchScoreEdit: { findMany: jest.fn().mockResolvedValue([]), update: jest.fn() },
    matchAnnotationSession: { findMany: jest.fn().mockResolvedValue([]), update: jest.fn() },
  };
}

describe('rewriteMatchArtifactsPlayerId scoped PointLog updates', () => {
  it('retorna cedo sem consultar PointLog quando matchIds está vazio', async () => {
    const tx = createFakeTx();
    await rewriteMatchArtifactsPlayerId(tx as unknown as Prisma.TransactionClient, [], 'src', 'dst');
    expect(tx.pointLog.updateMany).not.toHaveBeenCalled();
  });

  it('restringe updateMany de winnerId e serverId por matchId IN matchIds', async () => {
    const tx = createFakeTx();
    await rewriteMatchArtifactsPlayerId(
      tx as unknown as Prisma.TransactionClient,
      ['m-1', 'm-2'],
      'src',
      'dst',
    );
    expect(tx.pointLog.updateMany).toHaveBeenNthCalledWith(1, {
      where: { matchId: { in: ['m-1', 'm-2'] }, winnerId: 'src' },
      data: { winnerId: 'dst' },
    });
    expect(tx.pointLog.updateMany).toHaveBeenNthCalledWith(2, {
      where: { matchId: { in: ['m-1', 'm-2'] }, serverId: 'src' },
      data: { serverId: 'dst' },
    });
  });
});
