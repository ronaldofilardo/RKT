import type { Prisma } from '@prisma/client';

async function findUsersWithOtherActiveLinks(
  tx: Prisma.TransactionClient,
  userIds: string[],
): Promise<Set<string>> {
  if (userIds.length === 0) return new Set();
  const [memberships, players, coachLinks, guardianLinks] = await Promise.all([
    tx.membership.findMany({ where: { userId: { in: userIds }, status: 'ACTIVE' }, select: { userId: true } }),
    tx.player?.findMany
      ? tx.player.findMany({ where: { userId: { in: userIds } }, select: { userId: true } })
      : Promise.resolve([]),
    tx.coachAthleteLink?.findMany
      ? tx.coachAthleteLink.findMany({ where: { coachUserId: { in: userIds }, status: 'ACTIVE' }, select: { coachUserId: true } })
      : Promise.resolve([]),
    tx.guardianLink?.findMany
      ? tx.guardianLink.findMany({ where: { guardianUserId: { in: userIds }, status: 'ACTIVE' }, select: { guardianUserId: true } })
      : Promise.resolve([]),
  ]);
  return new Set([
    ...memberships.map((m) => m.userId),
    ...players.map((p) => p.userId).filter((uid): uid is string => Boolean(uid)),
    ...coachLinks.map((c) => c.coachUserId),
    ...guardianLinks.map((g) => g.guardianUserId),
  ]);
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

  const usersWithLinks = await findUsersWithOtherActiveLinks(tx, staffUserIds);
  const deactivatedUserIds = staffUserIds.filter((uid) => !usersWithLinks.has(uid));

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
