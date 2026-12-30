import { prisma } from '@/lib/prisma';
import type { GrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';
import { invalidateCtAccessCache } from './ct-billing-cache.logic';
import { clearActorCache } from './access-actor-cache.logic';

const FAMILY_DEPENDENT_QUOTA = 3;

async function findCoveredFamilyDependentUserIds(guardianUserId: string): Promise<string[]> {
  if (typeof prisma.guardianLink?.findMany !== 'function') return [];
  const links = await prisma.guardianLink.findMany({
    where: {
      guardianUserId,
      status: 'ACTIVE',
      revokedAt: null,
      player: { playerCts: { none: { status: 'ACTIVE' } } },
    },
    orderBy: [{ confirmedAt: 'asc' }, { createdAt: 'asc' }],
    select: { player: { select: { userId: true } } },
    take: FAMILY_DEPENDENT_QUOTA,
  });
  return links
    .map((item) => item.player?.userId)
    .filter((uid): uid is string => Boolean(uid));
}

export async function countExemptionMatchesSince(
  target: { ctId?: string | null; userId?: string | null },
  since: Date,
  grantedPlanTier?: GrantedGuardianPlanTier | null,
): Promise<number> {
  if (typeof prisma.match?.count !== 'function') return 0;
  if (target.ctId) {
    return prisma.match.count({
      where: { ctId: target.ctId, isTemplate: false, isPublicTemplate: false, createdAt: { gte: since } },
    });
  }
  const baseUserId = target.userId ?? '';
  if (!baseUserId) return 0;
  const userIds = grantedPlanTier === 'FAMILY'
    ? [baseUserId, ...(await findCoveredFamilyDependentUserIds(baseUserId))]
    : [baseUserId];
  const createdByFilter = userIds.length > 1 ? { in: userIds } : baseUserId;
  // Não filtra deletedAt: null — impede fraude de apagar partidas para ganhar créditos infinitos.
  return prisma.match.count({
    where: { createdByUserId: createdByFilter, ctId: null, isTemplate: false, isPublicTemplate: false, createdAt: { gte: since } },
  });
}

export async function markExemptionExhausted(
  exemptionId: string,
  target: { ctId?: string | null; userId?: string | null },
  now: Date,
  matchesUsedAtClose?: number,
): Promise<void> {
  const data = typeof matchesUsedAtClose === 'number'
    ? { status: 'EXHAUSTED', matchesUsedAtClose }
    : { status: 'EXHAUSTED' };
  await prisma.billingExemption.update({ where: { id: exemptionId }, data }).catch(() => null);
  if (target.ctId) {
    await prisma.trainingCenter.update({
      where: { id: target.ctId },
      data: { billingExempt: false, trialExpiredAt: now },
    }).catch(() => null);
    invalidateCtAccessCache(target.ctId);
    return;
  }
  if (!target.userId) return;
  const existingUser = typeof prisma.user?.findUnique === 'function'
    ? await prisma.user.findUnique({ where: { id: target.userId }, select: { canOperate: true } }).catch(() => null)
    : null;
  const userUpdate = existingUser?.canOperate === false
    ? { billingExempt: false }
    : { billingExempt: false, trialExpiredAt: now };
  await prisma.user.update({ where: { id: target.userId }, data: userUpdate }).catch(() => null);
  clearActorCache(target.userId);
}
