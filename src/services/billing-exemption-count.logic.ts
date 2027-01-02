import { prisma } from '@/lib/prisma';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import type { GrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';

const DEFAULT_FAMILY_DEPENDENT_QUOTA = 3;

async function resolveFamilyDependentQuota(): Promise<number> {
  try {
    const plans = await fetchAllPlans();
    const family = plans.find((p) => p.id === 'FAMILY' && p.isActive !== false && p.target === 'RESPONSAVEL');
    return family?.quotaAthletes && family.quotaAthletes > 0 ? family.quotaAthletes : DEFAULT_FAMILY_DEPENDENT_QUOTA;
  } catch {
    return DEFAULT_FAMILY_DEPENDENT_QUOTA;
  }
}

async function findCoveredFamilyDependentUserIds(guardianUserId: string): Promise<string[]> {
  const [quota, minorLinks, adults] = await Promise.all([
    resolveFamilyDependentQuota(),
    typeof prisma.guardianLink?.findMany === 'function'
      ? prisma.guardianLink.findMany({
          where: { guardianUserId, status: 'ACTIVE', revokedAt: null, player: { playerCts: { none: { status: 'ACTIVE' } }, coachAthleteLinks: { none: { status: 'ACTIVE' } } } },
          orderBy: [{ confirmedAt: 'asc' }, { createdAt: 'asc' }],
          select: { createdAt: true, player: { select: { userId: true } } },
        })
      : Promise.resolve([]),
    typeof prisma.player?.findMany === 'function'
      ? prisma.player.findMany({
          where: { createdByUserId: guardianUserId, guardianGate: 'FAMILY_ADULT' as any, playerCts: { none: { status: 'ACTIVE' } }, coachAthleteLinks: { none: { status: 'ACTIVE' } } },
          orderBy: { createdAt: 'asc' },
          select: { userId: true, createdAt: true },
        })
      : Promise.resolve([]),
  ]);

  return [
    ...minorLinks.map((item) => ({ userId: item.player?.userId ?? null, createdAt: item.createdAt?.getTime?.() ?? 0 })),
    ...adults.map((item) => ({ userId: item.userId ?? null, createdAt: item.createdAt?.getTime?.() ?? 0 })),
  ]
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, quota)
    .map((item) => item.userId)
    .filter((uid): uid is string => Boolean(uid));
}

async function findCoveredCoachAthleteUserIds(coachUserId: string): Promise<string[]> {
  if (typeof prisma.coachAthleteLink?.findMany !== 'function') return [];
  const links = await prisma.coachAthleteLink.findMany({
    where: { coachUserId, status: 'ACTIVE', player: { userId: { not: null }, playerCts: { none: { status: 'ACTIVE' } } } },
    select: { player: { select: { userId: true } } },
  });
  return links.map((item) => item.player?.userId).filter((uid): uid is string => Boolean(uid));
}

export async function countExemptionMatchesSince(
  target: { ctId?: string | null; userId?: string | null },
  since: Date,
  grantedPlanTier?: GrantedGuardianPlanTier | null,
): Promise<number> {
  if (typeof prisma.match?.count !== 'function') return 0;
  if (target.ctId) {
    return prisma.match.count({
      where: { ctId: target.ctId, isTemplate: false, isPublicTemplate: false, state: { not: 'CANCELLED' }, createdAt: { gte: since } },
    });
  }
  const baseUserId = target.userId ?? '';
  if (!baseUserId) return 0;
  const extraUserIds = grantedPlanTier === 'FAMILY'
    ? await findCoveredFamilyDependentUserIds(baseUserId)
    : !grantedPlanTier
      ? await findCoveredCoachAthleteUserIds(baseUserId)
      : [];
  const userIds = Array.from(new Set([baseUserId, ...extraUserIds]));
  const createdByFilter = userIds.length > 1 ? { in: userIds } : baseUserId;
  // Não filtra deletedAt: null — impede fraude de apagar partidas para ganhar créditos infinitos.
  return prisma.match.count({
    where: { createdByUserId: createdByFilter, ctId: null, isTemplate: false, isPublicTemplate: false, state: { not: 'CANCELLED' }, createdAt: { gte: since } },
  });
}
