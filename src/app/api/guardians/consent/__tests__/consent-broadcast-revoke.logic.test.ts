import type { Prisma } from '@prisma/client';
import { cascadeRevokeBroadcastForMinor } from '../consent-broadcast-revoke.logic';

const NOW = new Date('2026-12-24T12:00:00Z');

function makeTx(matchRows: Array<{ id: string }>) {
  return {
    match: {
      findMany: jest.fn().mockResolvedValue(matchRows),
      updateMany: jest.fn().mockResolvedValue({ count: matchRows.length }),
    },
    matchShareLink: { updateMany: jest.fn().mockResolvedValue({ count: 1 }) },
    matchSpectator: { updateMany: jest.fn().mockResolvedValue({ count: 2 }) },
  } as unknown as Prisma.TransactionClient;
}

describe('cascadeRevokeBroadcastForMinor', () => {
  it('retorna 0 sem atualizar links quando o menor não tem partidas', async () => {
    const tx = makeTx([]);
    await expect(cascadeRevokeBroadcastForMinor(tx, 'p-minor', NOW)).resolves.toBe(0);
    expect(tx.matchShareLink.updateMany).not.toHaveBeenCalled();
    expect(tx.matchSpectator.updateMany).not.toHaveBeenCalled();
  });

  it('revoga links e espectadores e rebaixa visibilidade para PRIVATE', async () => {
    const tx = makeTx([{ id: 'm-1' }, { id: 'm-2' }]);
    await expect(cascadeRevokeBroadcastForMinor(tx, 'p-minor', NOW)).resolves.toBe(2);
    expect(tx.matchShareLink.updateMany).toHaveBeenCalledWith({
      where: { matchId: { in: ['m-1', 'm-2'] }, revokedAt: null },
      data: { revokedAt: NOW },
    });
    expect(tx.matchSpectator.updateMany).toHaveBeenCalledWith({
      where: { matchId: { in: ['m-1', 'm-2'] }, revokedAt: null },
      data: { revokedAt: NOW },
    });
    expect(tx.match.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['m-1', 'm-2'] }, visibility: { in: ['PUBLIC', 'CIRCLE'] } },
      data: { visibility: 'PRIVATE' },
    });
    expect(tx.match.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['m-1', 'm-2'] }, eventScope: 'PUBLIC' },
      data: { eventScope: 'PRIVATE_PERSONAL', isPublicTemplate: false },
    });
  });
});
