import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import {
  hasActiveLinkedCtAccess,
  hasPersonalActiveSubscription,
  resolveActiveCtId,
} from '@/services/ct-billing-guard';
import { resolveClubLinkedAthleteBilling } from '@/services/athlete-club-billing.logic';
import type { RLSUser } from '@/lib/rls-context';

export async function checkMatchCreationQuota(
  userId: string,
  user: RLSUser | null | undefined,
): Promise<{ allowed: boolean; message?: string }> {
  try {
    if (user?.role === 'ADMIN') return { allowed: true };
    if (!prisma.user?.findUnique) return { allowed: true };

    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        createdAt: true,
        billingExempt: true,
        memberships: { where: { status: 'ACTIVE' }, select: { kind: true, ctId: true, status: true } },
      },
    });

    if (!dbUser) return { allowed: true };

    const activeContextId = user?.contextId ?? null;
    const activeArea = user?.activeArea ?? null;
    const isParticular = activeContextId === 'PARTICULAR' || activeArea === 'TREINADOR_AVULSO';
    const ctId = resolveActiveCtId(activeContextId, activeArea, dbUser.memberships ?? []);

    let matchesCount = 0;
    if (prisma.match?.count) {
      const where = ctId
        ? { ctId, deletedAt: null }
        : isParticular
          ? { createdByUserId: userId, ctId: null, deletedAt: null }
          : { createdByUserId: userId, deletedAt: null };
      matchesCount = await prisma.match.count({ where });
    }

    if (ctId) {
      const ct = prisma.trainingCenter?.findUnique
        ? await prisma.trainingCenter.findUnique({
            where: { id: ctId },
            select: {
              createdAt: true,
              billingExempt: true,
              billingExemptRevokedAt: true,
              subscriptions: { where: { status: 'ACTIVE' }, select: { id: true }, take: 1 },
            },
          })
        : null;

      const billing = calculateBillingState({
        role: user?.role,
        activeContextId,
        activeArea,
        isLinkedToPayingEntity: false,
        isBillingExempt: isCtBillingExemptActive(ct),
        hasActivePaidPlan: Boolean(ct?.subscriptions?.length),
        matchesCount,
        accountCreatedAt: ct?.createdAt ?? dbUser.createdAt,
      });
      return { allowed: billing.canCreateMatch, message: billing.message };
    }

    const userExempt = Boolean((dbUser as { billingExempt?: boolean }).billingExempt);
    if (!ctId && userExempt) return { allowed: true };

    const clubAthleteBilling = await resolveClubLinkedAthleteBilling({
      userId,
      activeContextId,
      activeArea,
      userBillingExempt: userExempt,
    });
    if (clubAthleteBilling) return { allowed: clubAthleteBilling.canCreateMatch, message: clubAthleteBilling.message };

    const isAutonomousArea = activeArea === 'ATLETA' || activeArea === 'ESPECTADOR' || activeArea === 'ANOTADOR';
    const isLinkedToPayingEntity = isParticular || isAutonomousArea ? false : await hasActiveLinkedCtAccess(dbUser.memberships ?? []);
    const hasActivePaidPlan = await hasPersonalActiveSubscription(userId);

    const billing = calculateBillingState({
      role: user?.role, activeContextId, activeArea, isLinkedToPayingEntity,
      isBillingExempt: userExempt, hasActivePaidPlan, matchesCount, accountCreatedAt: dbUser.createdAt,
    });

    return { allowed: billing.canCreateMatch, message: billing.message };
  } catch {
    return { allowed: true };
  }
}
