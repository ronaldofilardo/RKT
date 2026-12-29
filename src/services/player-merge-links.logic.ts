import type { Prisma } from '@prisma/client';

/**
 * Migra vínculos relacionais (PlayerCT e CoachAthleteLink) evitando violação de
 * unicidade (P2002) caso targetId já possua o mesmo CT ou treinador, e encerra
 * AthleteClaims pendentes residuais do sourceId.
 */
export async function migratePlayerLinks(
  tx: Prisma.TransactionClient,
  sourceId: string,
  targetId: string,
  actorUserId: string,
  excludeClaimId?: string,
): Promise<void> {
  const existingTargetCts = await tx.playerCT.findMany({
    where: { playerId: targetId },
    select: { ctId: true },
  });
  const targetCtIds = existingTargetCts.map((r) => r.ctId);
  if (targetCtIds.length > 0) {
    await tx.playerCT.deleteMany({ where: { playerId: sourceId, ctId: { in: targetCtIds } } });
  }
  await tx.playerCT.updateMany({ where: { playerId: sourceId }, data: { playerId: targetId } });

  const existingTargetCoaches = await tx.coachAthleteLink.findMany({
    where: { playerId: targetId },
    select: { coachUserId: true },
  });
  const targetCoachIds = existingTargetCoaches.map((r) => r.coachUserId);
  if (targetCoachIds.length > 0) {
    await tx.coachAthleteLink.deleteMany({
      where: { playerId: sourceId, coachUserId: { in: targetCoachIds } },
    });
  }
  await tx.coachAthleteLink.updateMany({ where: { playerId: sourceId }, data: { playerId: targetId } });

  await tx.athleteClaim.updateMany({
    where: {
      playerId: sourceId,
      status: 'PENDING',
      ...(excludeClaimId ? { id: { not: excludeClaimId } } : {}),
    },
    data: { status: 'REJECTED', decidedByUserId: actorUserId },
  });
}
