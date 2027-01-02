import { prisma } from '@/lib/prisma';
import { invalidateActor } from './accessService';
import { findFamilyHolderUserId } from './athlete-guardian-billing-quota.logic';

async function loadRelatedUserIds(userId: string): Promise<string[]> {
  const playerRow = typeof prisma.player?.findUnique === 'function'
    ? await prisma.player.findUnique({ where: { userId }, select: { id: true } }).catch(() => null)
    : null;

  const [minorDeps, adultDeps, holderId, coachedAthletes, coachesOfMe] = await Promise.all([
    typeof prisma.guardianLink?.findMany === 'function'
      ? prisma.guardianLink.findMany({
          where: { guardianUserId: userId, status: 'ACTIVE', revokedAt: null },
          select: { player: { select: { userId: true } } },
        }).catch(() => [])
      : Promise.resolve([]),
    typeof prisma.player?.findMany === 'function'
      ? prisma.player.findMany({
          where: { createdByUserId: userId, guardianGate: 'FAMILY_ADULT' as any, userId: { not: null } },
          select: { userId: true },
        }).catch(() => [])
      : Promise.resolve([]),
    playerRow?.id ? findFamilyHolderUserId(playerRow.id).catch(() => null) : Promise.resolve(null),
    typeof prisma.coachAthleteLink?.findMany === 'function'
      ? prisma.coachAthleteLink.findMany({
          where: { coachUserId: userId, status: 'ACTIVE', player: { userId: { not: null } } },
          select: { player: { select: { userId: true } } },
        }).catch(() => [])
      : Promise.resolve([]),
    playerRow?.id && typeof prisma.coachAthleteLink?.findMany === 'function'
      ? prisma.coachAthleteLink.findMany({
          where: { playerId: playerRow.id, status: 'ACTIVE' },
          select: { coachUserId: true },
        }).catch(() => [])
      : Promise.resolve([]),
  ]);

  const ids = new Set<string>();
  for (const row of minorDeps) if (row.player?.userId) ids.add(row.player.userId);
  for (const row of adultDeps) if (row.userId) ids.add(row.userId);
  if (holderId) ids.add(holderId);
  for (const row of coachedAthletes) if (row.player?.userId) ids.add(row.player.userId);
  for (const row of coachesOfMe) if (row.coachUserId) ids.add(row.coachUserId);
  ids.delete(userId);
  return Array.from(ids);
}

/**
 * Invalida o cache de Actor do usuário e de todos os vinculados financeiramente
 * (titular ↔ dependentes menores/FAMILY_ADULT ↔ treinador particular ↔ atletas).
 */
export async function invalidateRelatedBillingActors(userId: string): Promise<void> {
  invalidateActor(userId);
  const related = await loadRelatedUserIds(userId).catch(() => []);
  for (const id of related) invalidateActor(id);
}
