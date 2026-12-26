import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';

export async function applyClubUnlinkApproval(
  tx: Prisma.TransactionClient,
  request: {
    id: string;
    ctId: string;
    targetType: 'ATHLETE' | 'COACH';
    playerId: string | null;
    membershipId: string | null;
  },
  resolvedStatus: 'APPROVED' | 'AUTO_APPROVED',
  resolvedByUserId: string | null,
  now: Date = new Date(),
): Promise<void> {
  const endedReason = resolvedStatus === 'AUTO_APPROVED' ? 'AUTO_APPROVED' : 'SELF_UNLINK';
  if (request.targetType === 'ATHLETE' && request.playerId) {
    await tx.playerCT.updateMany({
      where: { playerId: request.playerId, ctId: request.ctId, status: { in: ['PENDING', 'ACTIVE'] } },
      data: { status: 'ENDED', endedAt: now, endedReason, endedByUserId: resolvedByUserId },
    });
  }
  if (request.targetType === 'COACH' && request.membershipId) {
    await tx.membership.updateMany({
      where: { id: request.membershipId, ctId: request.ctId, status: 'ACTIVE' },
      data: { status: 'ENDED', endedAt: now, endedReason, endedByUserId: resolvedByUserId },
    });
  }
  await tx.clubUnlinkRequest.update({
    where: { id: request.id },
    data: { status: resolvedStatus, resolvedByUserId, resolvedAt: now },
  });
}

/**
 * Avalia sob demanda (sem cron) pedidos de desvinculação com SLA vencido (5 dias úteis)
 * e aprova automaticamente cada um dentro de transação.
 */
export async function resolveExpiredUnlinkRequests(
  where: Prisma.ClubUnlinkRequestWhereInput = {},
  now: Date = new Date(),
): Promise<number> {
  const expired = await prisma.clubUnlinkRequest.findMany({
    where: { ...where, status: 'PENDING', slaExpiresAt: { lte: now } },
    select: { id: true, ctId: true, targetType: true, playerId: true, membershipId: true },
    take: 50,
  });
  for (const req of expired) {
    await prisma.$transaction((tx) =>
      applyClubUnlinkApproval(tx, req, 'AUTO_APPROVED', null, now),
    );
  }
  return expired.length;
}
