import type { Prisma } from '@prisma/client';

async function hasOtherActiveLink(tx: Prisma.TransactionClient, userId: string): Promise<boolean> {
  const [membership, playerProfile, coachLink, guardianLink] = await Promise.all([
    tx.membership.findFirst({ where: { userId, status: 'ACTIVE' }, select: { id: true } }),
    tx.player?.findFirst ? tx.player.findFirst({ where: { userId }, select: { id: true } }) : Promise.resolve(null),
    tx.coachAthleteLink?.findFirst
      ? tx.coachAthleteLink.findFirst({ where: { coachUserId: userId, status: 'ACTIVE' }, select: { id: true } })
      : Promise.resolve(null),
    tx.guardianLink?.findFirst
      ? tx.guardianLink.findFirst({ where: { guardianUserId: userId, status: 'ACTIVE' }, select: { id: true } })
      : Promise.resolve(null),
  ]);
  return Boolean(membership || playerProfile || coachLink || guardianLink);
}

/**
 * Encerra vínculos de equipe (Membership) e atletas (PlayerCT) de um clube,
 * expira convites pendentes e desativa contas exclusivas de gestão/treino.
 * Atletas mantêm User.isActive = true (conta pessoal / degustação).
 */
export async function executeCloseClubCascade(
  tx: Prisma.TransactionClient,
  ctId: string,
  now: Date = new Date(),
): Promise<{ affectedUserIds: string[]; deactivatedUserIds: string[] }> {
  const staffMemberships = await tx.membership.findMany({
    where: { ctId, status: 'ACTIVE' },
    select: { userId: true },
  });
  const athleteLinks = typeof tx.playerCT?.findMany === 'function'
    ? await tx.playerCT.findMany({
        where: { ctId, status: 'ACTIVE', player: { userId: { not: null } } },
        select: { player: { select: { userId: true } } },
      })
    : [];

  await tx.membership.updateMany({
    where: { ctId, status: 'ACTIVE' },
    data: { status: 'ENDED', endedAt: now },
  });

  if (typeof tx.playerCT?.updateMany === 'function') {
    await tx.playerCT.updateMany({
      where: { ctId, status: 'ACTIVE' },
      data: { status: 'ENDED', endedAt: now },
    });
  }

  if (typeof tx.linkInvite?.updateMany === 'function') {
    await tx.linkInvite.updateMany({
      where: { ctId, expiresAt: { gt: now } },
      data: { expiresAt: now },
    });
  }

  const staffUserIds = Array.from(new Set(staffMemberships.map((m) => m.userId)));
  const athleteUserIds = athleteLinks
    .map((pc) => pc.player.userId)
    .filter((uid): uid is string => Boolean(uid));

  const deactivatedUserIds: string[] = [];
  for (const uid of staffUserIds) {
    if (!(await hasOtherActiveLink(tx, uid))) {
      deactivatedUserIds.push(uid);
    }
  }

  if (deactivatedUserIds.length > 0) {
    await tx.user.updateMany({
      where: { id: { in: deactivatedUserIds } },
      data: { isActive: false },
    });
    if (typeof tx.passwordResetRequest?.updateMany === 'function') {
      await tx.passwordResetRequest.updateMany({
        where: { userId: { in: deactivatedUserIds }, status: { in: ['PENDING', 'LINK_ISSUED'] } },
        data: { status: 'REJECTED', tokenHash: null, tokenExpiresAt: null },
      });
    }
  }

  return {
    affectedUserIds: Array.from(new Set([...staffUserIds, ...athleteUserIds])),
    deactivatedUserIds,
  };
}
