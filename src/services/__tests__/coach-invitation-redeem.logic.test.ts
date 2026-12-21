jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachInvitationToken: { findUnique: jest.fn(), updateMany: jest.fn() },
    coachAthleteLink: { upsert: jest.fn() },
    $transaction: jest.fn(),
  },
}));
jest.mock('@/services/audit-log.service', () => ({
  writeAuditLog: jest.fn().mockResolvedValue({}),
}));

import { prisma } from '@/lib/prisma';
import { writeAuditLog } from '@/services/audit-log.service';
import { hashInviteToken, inspectCoachInvitation, redeemCoachInvitation } from '../coach-invitation-redeem.logic';

describe('coach-invitation-redeem.logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.$transaction as jest.Mock).mockImplementation((cb: (tx: typeof prisma) => unknown) => cb(prisma));
  });

  it('inspectCoachInvitation retorna valid: true para convite ativo', async () => {
    (prisma.coachInvitationToken.findUnique as jest.Mock).mockResolvedValue({
      coachName: 'Coach João',
      expiresAt: new Date(Date.now() + 60_000),
      usedAt: null,
      revokedAt: null,
      player: { name: 'Ana Silva' },
    });

    const result = await inspectCoachInvitation('raw-invite-token-123');
    expect(result).toEqual({ valid: true, coachName: 'Coach João', playerName: 'Ana Silva' });
    expect(prisma.coachInvitationToken.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tokenHash: hashInviteToken('raw-invite-token-123') } }),
    );
  });

  it('inspectCoachInvitation identifica convite expirado, usado ou revogado', async () => {
    (prisma.coachInvitationToken.findUnique as jest.Mock).mockResolvedValueOnce({
      coachName: null, expiresAt: new Date(Date.now() - 1000), usedAt: null, revokedAt: null, player: { name: 'Ana' },
    });
    expect(await inspectCoachInvitation('tok-expired-1234')).toEqual({ valid: false, reason: 'EXPIRED' });

    (prisma.coachInvitationToken.findUnique as jest.Mock).mockResolvedValueOnce({
      coachName: null, expiresAt: new Date(Date.now() + 60_000), usedAt: new Date(), revokedAt: null, player: { name: 'Ana' },
    });
    expect(await inspectCoachInvitation('tok-used-1234567')).toEqual({ valid: false, reason: 'USED' });

    (prisma.coachInvitationToken.findUnique as jest.Mock).mockResolvedValueOnce({
      coachName: null, expiresAt: new Date(Date.now() + 60_000), usedAt: null, revokedAt: new Date(), player: { name: 'Ana' },
    });
    expect(await inspectCoachInvitation('tok-revoked-1234')).toEqual({ valid: false, reason: 'REVOKED' });
  });

  it('redeemCoachInvitation consome atomicamente e cria vínculo ACTIVE (decisão de produto)', async () => {
    (prisma.coachInvitationToken.findUnique as jest.Mock).mockResolvedValue({
      id: 'inv-1', playerId: 'player-1', guardianUserId: 'guard-1',
    });
    (prisma.coachInvitationToken.updateMany as jest.Mock).mockResolvedValue({ count: 1 });
    (prisma.coachAthleteLink.upsert as jest.Mock).mockResolvedValue({ id: 'link-1' });

    const result = await redeemCoachInvitation('raw-invite-token-123', 'coach-1');
    expect(result).toEqual({ ok: true, linkId: 'link-1', playerId: 'player-1', status: 'ACTIVE' });
    expect(prisma.coachAthleteLink.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ coachUserId: 'coach-1', playerId: 'player-1', status: 'ACTIVE', initiatedBy: 'GUARDIAN' }),
        update: expect.objectContaining({ status: 'ACTIVE', initiatedBy: 'GUARDIAN', endedAt: null }),
      }),
    );
    expect(writeAuditLog).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'COACH_INVITE_REDEEMED', actorUserId: 'coach-1', resourceId: 'inv-1' }),
      prisma,
    );
  });

  it('redeemCoachInvitation retorna 410 em replay/corrida (updateMany count === 0)', async () => {
    (prisma.coachInvitationToken.findUnique as jest.Mock).mockResolvedValue({
      id: 'inv-1', playerId: 'player-1', guardianUserId: 'guard-1',
    });
    (prisma.coachInvitationToken.updateMany as jest.Mock).mockResolvedValue({ count: 0 });

    const result = await redeemCoachInvitation('raw-invite-token-123', 'coach-2');
    expect(result).toEqual({ ok: false, status: 410, error: 'INVITE_INVALID_OR_USED' });
    expect(prisma.coachAthleteLink.upsert).not.toHaveBeenCalled();
  });
});
