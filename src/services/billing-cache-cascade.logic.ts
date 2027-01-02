import { prisma } from '@/lib/prisma';
import { invalidateActor } from './accessService';
import { findFamilyHolderUserId } from './athlete-guardian-billing-quota.logic';

function fetchMinorDepUserIds(userId: string): Promise<Array<{ player: { userId: string | null } }>> {
  if (typeof prisma.guardianLink?.findMany !== 'function') return Promise.resolve([]);
  return prisma.guardianLink.findMany({
    where: { guardianUserId: userId, status: 'ACTIVE', revokedAt: null },
    select: { player: { select: { userId: true } } },
  }).catch(() => []);
}

function fetchAdultDepUserIds(userId: string): Promise<Array<{ userId: string | null }>> {
  if (typeof prisma.player?.findMany !== 'function') return Promise.resolve([]);
  return prisma.player.findMany({
    where: { createdByUserId: userId, guardianGate: 'FAMILY_ADULT' as any, userId: { not: null } },
    select: { userId: true },
  }).catch(() => []);
}

function fetchCoachedAthleteIds(userId: string): Promise<Array<{ player: { userId: string | null } }>> {
  if (typeof prisma.coachAthleteLink?.findMany !== 'function') return Promise.resolve([]);
  return prisma.coachAthleteLink.findMany({
    where: { coachUserId: userId, status: 'ACTIVE', player: { userId: { not: null } } },
    select: { player: { select: { userId: true } } },
  }).catch(() => []);
}

function fetchCoachIdsOfPlayer(playerId?: string | null): Promise<Array<{ coachUserId: string }>> {
  if (!playerId || typeof prisma.coachAthleteLink?.findMany !== 'function') return Promise.resolve([]);
  return prisma.coachAthleteLink.findMany({
    where: { playerId, status: 'ACTIVE' },
    select: { coachUserId: true },
  }).catch(() => []);
}

async function loadRelatedUserIds(userId: string): Promise<string[]> {
  const playerRow = typeof prisma.player?.findUnique === 'function'
    ? await prisma.player.findUnique({ where: { userId }, select: { id: true } }).catch(() => null)
    : null;

  const [minorDeps, adultDeps, holderId, coachedAthletes, coachesOfMe] = await Promise.all([
    fetchMinorDepUserIds(userId),
    fetchAdultDepUserIds(userId),
    playerRow?.id ? findFamilyHolderUserId(playerRow.id).catch(() => null) : Promise.resolve(null),
    fetchCoachedAthleteIds(userId),
    fetchCoachIdsOfPlayer(playerRow?.id),
  ]);

  const ids = new Set<string>([
    ...minorDeps.map((row) => row.player?.userId),
    ...adultDeps.map((row) => row.userId),
    holderId,
    ...coachedAthletes.map((row) => row.player?.userId),
    ...coachesOfMe.map((row) => row.coachUserId),
  ].filter((id): id is string => Boolean(id) && id !== userId));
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
