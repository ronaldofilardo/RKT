import type { Prisma } from '@prisma/client';
import { executeCloseClubCascade } from '../close-club-cascade.logic';

function createMockTx() {
  return {
    membership: { findMany: jest.fn(), updateMany: jest.fn(), findFirst: jest.fn() },
    playerCT: { findMany: jest.fn(), updateMany: jest.fn() },
    linkInvite: { updateMany: jest.fn() },
    player: { findFirst: jest.fn() },
    coachAthleteLink: { findFirst: jest.fn() },
    guardianLink: { findFirst: jest.fn() },
    user: { updateMany: jest.fn() },
    passwordResetRequest: { updateMany: jest.fn() },
  };
}

describe('executeCloseClubCascade', () => {
  it('encerra vínculos do clube, expira convites, desativa gestor exclusivo e mantém atleta ativo', async () => {
    const tx = createMockTx();
    const now = new Date('2026-12-07T00:00:00.000Z');
    tx.membership.findMany.mockResolvedValue([{ userId: 'u-gestor' }, { userId: 'u-coach-multi' }]);
    tx.playerCT.findMany.mockResolvedValue([{ player: { userId: 'u-atleta' } }]);
    tx.membership.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'm-other-ct' });
    tx.player.findFirst.mockResolvedValue(null);
    tx.coachAthleteLink.findFirst.mockResolvedValue(null);
    tx.guardianLink.findFirst.mockResolvedValue(null);

    const res = await executeCloseClubCascade(tx as unknown as Prisma.TransactionClient, 'ct-1', now);

    expect(tx.membership.updateMany).toHaveBeenCalledWith({
      where: { ctId: 'ct-1', status: 'ACTIVE' },
      data: { status: 'ENDED', endedAt: now },
    });
    expect(tx.playerCT.updateMany).toHaveBeenCalledWith({
      where: { ctId: 'ct-1', status: 'ACTIVE' },
      data: { status: 'ENDED', endedAt: now },
    });
    expect(tx.linkInvite.updateMany).toHaveBeenCalledWith({
      where: { ctId: 'ct-1', expiresAt: { gt: now } },
      data: { expiresAt: now },
    });
    expect(res.deactivatedUserIds).toEqual(['u-gestor']);
    expect(res.affectedUserIds).toEqual(['u-gestor', 'u-coach-multi', 'u-atleta']);
    expect(tx.user.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['u-gestor'] } },
      data: { isActive: false },
    });
    expect(tx.passwordResetRequest.updateMany).toHaveBeenCalledWith({
      where: { userId: { in: ['u-gestor'] }, status: { in: ['PENDING', 'LINK_ISSUED'] } },
      data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
    });
  });

  it('não desativa ninguém quando todos têm vínculo particular ou perfil de atleta', async () => {
    const tx = createMockTx();
    tx.membership.findMany.mockResolvedValue([{ userId: 'u-coach-particular' }]);
    tx.playerCT.findMany.mockResolvedValue([]);
    tx.membership.findFirst.mockResolvedValue(null);
    tx.player.findFirst.mockResolvedValue(null);
    tx.coachAthleteLink.findFirst.mockResolvedValue({ id: 'cal-1' });
    tx.guardianLink.findFirst.mockResolvedValue(null);

    const res = await executeCloseClubCascade(tx as unknown as Prisma.TransactionClient, 'ct-1');

    expect(res.deactivatedUserIds).toEqual([]);
    expect(tx.user.updateMany).not.toHaveBeenCalled();
    expect(tx.passwordResetRequest.updateMany).not.toHaveBeenCalled();
  });
});
