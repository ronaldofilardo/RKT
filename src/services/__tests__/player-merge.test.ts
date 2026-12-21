jest.mock('@/lib/prisma', () => {
  const mock: Record<string, any> = {
    player: { findUnique: jest.fn(), update: jest.fn() },
    match: { updateMany: jest.fn() },
    playerCT: { updateMany: jest.fn() },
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

const mockPrismaPlayerFindUnique = prisma.player.findUnique as jest.MockedFunction<any>;
const mockPrismaPlayerUpdate = prisma.player.update as jest.MockedFunction<any>;
const mockPrismaMatchUpdateMany = prisma.match.updateMany as jest.MockedFunction<any>;
const mockPrismaPlayerCTUpdateMany = prisma.playerCT.updateMany as jest.MockedFunction<any>;
const mockWriteAuditLog = writeAuditLog as jest.MockedFunction<any>;
const mockPrismaTransaction = (prisma as any).$transaction as jest.MockedFunction<any>;

describe('player-merge.logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPrismaTransaction.mockImplementation(async (cb: (tx: Record<string, any>) => unknown) => cb(prisma));
  });

  it('faz merge completo transferindo partidas, PlayerCTs e writeAuditLog', async () => {
    mockPrismaPlayerFindUnique
      .mockResolvedValueOnce({ id: 'source-1', name: 'Fonte', mergedIntoId: null })
      .mockResolvedValueOnce({ id: 'target-1', name: 'Alvo', mergedIntoId: null });

    const result = await mergePlayers({ sourceId: 'source-1', targetId: 'target-1', actorUserId: 'u-admin' });

    expect(result).toEqual({ sourceId: 'source-1', targetId: 'target-1', mergedIntoId: 'target-1' });
    expect(mockPrismaTransaction).toHaveBeenCalledTimes(1);
    expect(mockPrismaMatchUpdateMany).toHaveBeenCalledWith({ where: { player1Id: 'source-1' }, data: { player1Id: 'target-1' } });
    expect(mockPrismaMatchUpdateMany).toHaveBeenCalledWith({ where: { player2Id: 'source-1' }, data: { player2Id: 'target-1' } });
    expect(mockPrismaMatchUpdateMany).toHaveBeenCalledWith({ where: { player1PartnerId: 'source-1' }, data: { player1PartnerId: 'target-1' } });
    expect(mockPrismaMatchUpdateMany).toHaveBeenCalledWith({ where: { player2PartnerId: 'source-1' }, data: { player2PartnerId: 'target-1' } });
    expect(mockPrismaPlayerCTUpdateMany).toHaveBeenCalledWith({ where: { playerId: 'source-1' }, data: { playerId: 'target-1' } });
    expect(mockPrismaPlayerUpdate).toHaveBeenCalledWith({ where: { id: 'source-1' }, data: { mergedIntoId: 'target-1' } });
    expect(mockWriteAuditLog).toHaveBeenCalledWith(
      {
        actorUserId: 'u-admin',
        action: 'player:merge',
        resourceType: 'Player',
        resourceId: 'target-1',
        meta: { sourceId: 'source-1', targetId: 'target-1', sourceName: 'Fonte', targetName: 'Alvo' },
      },
      prisma,
    );
  });

  it('lança erro quando source não existe', async () => {
    mockPrismaPlayerFindUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'target-1', name: 'Target', mergedIntoId: null });
    await expect(mergePlayers({ sourceId: 'inexistente', targetId: 'target-1', actorUserId: 'u-admin' }))
      .rejects.toThrow('PLAYER_NOT_FOUND');
  });

  it('lança erro quando target não existe', async () => {
    mockPrismaPlayerFindUnique
      .mockResolvedValueOnce({ id: 'source-1', name: 'Source', mergedIntoId: null })
      .mockResolvedValueOnce(null);
    await expect(mergePlayers({ sourceId: 'source-1', targetId: 'inexistente', actorUserId: 'u-admin' }))
      .rejects.toThrow('PLAYER_NOT_FOUND');
  });

  it('lança erro quando source e target são iguais', async () => {
    await expect(mergePlayers({ sourceId: 'mesmo', targetId: 'mesmo', actorUserId: 'u-admin' }))
      .rejects.toThrow('SAME_PLAYER');
    expect(mockPrismaPlayerFindUnique).not.toHaveBeenCalled();
  });

  it('lança erro quando source já foi mesclado', async () => {
    mockPrismaPlayerFindUnique
      .mockResolvedValueOnce({ id: 'source-1', name: 'Fonte', mergedIntoId: 'outro' })
      .mockResolvedValueOnce({ id: 'target-1', name: 'Alvo', mergedIntoId: null });
    await expect(mergePlayers({ sourceId: 'source-1', targetId: 'target-1', actorUserId: 'u-admin' }))
      .rejects.toThrow('ALREADY_MERGED');
  });
});
