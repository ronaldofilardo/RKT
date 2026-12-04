import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import {
  hasActiveLinkedCtAccess,
  hasPersonalActiveSubscription,
  resolveActiveCtId,
} from '@/services/ct-billing-guard';
import { resolveClubLinkedAthleteBilling } from '@/services/athlete-club-billing.logic';
import type { BillingAccountState } from '@/types/billing';

export interface ResolveBillingOptions {
  userId: string;
  role: string;
  createdAt: Date;
  activeContextId: string | null;
  activeArea: string | null;
  memberships: Array<{ kind: string; ctId: string | null; status: string }>;
  activeCt?: {
    createdAt: Date;
    billingExempt: boolean;
    billingExemptRevokedAt: Date | null;
    subscriptions: Array<{ status: string; pastDueSince: Date | null }>;
  } | null;
}

export async function resolveUserBillingState(
  opts: ResolveBillingOptions,
): Promise<BillingAccountState> {
  const isParticular = opts.activeContextId === 'PARTICULAR' || opts.activeArea === 'TREINADOR_AVULSO';
  const ctId = resolveActiveCtId(opts.activeContextId, opts.activeArea, opts.memberships);

  let matchesCount = 0;
  if (prisma.match?.count) {
    if (ctId) {
      matchesCount = await prisma.match.count({
        where: { ctId, deletedAt: null },
      });
    } else if (isParticular) {
      matchesCount = await prisma.match.count({
        where: { createdByUserId: opts.userId, ctId: null, deletedAt: null },
      });
    } else {
      matchesCount = await prisma.match.count({
        where: { createdByUserId: opts.userId, deletedAt: null },
      });
    }
  }

  if (ctId) {
    const ct = opts.activeCt ?? null;

    const latestSub = ct?.subscriptions?.[0];
    return calculateBillingState({
      role: opts.role,
      activeContextId: opts.activeContextId,
      activeArea: opts.activeArea,
      isLinkedToPayingEntity: false,
      isBillingExempt: isCtBillingExemptActive(ct),
      hasActivePaidPlan: latestSub?.status === 'ACTIVE',
      subscriptionStatus: latestSub?.status ?? null,
      pastDueSince: latestSub?.pastDueSince ?? null,
      matchesCount,
      accountCreatedAt: ct?.createdAt ?? opts.createdAt,
    });
  }

  const clubAthleteBilling = await resolveClubLinkedAthleteBilling({
    userId: opts.userId,
    activeContextId: opts.activeContextId,
    activeArea: opts.activeArea,
  });
  if (clubAthleteBilling) return clubAthleteBilling;

  const isAutonomousArea = opts.activeArea === 'ATLETA' || opts.activeArea === 'ESPECTADOR' || opts.activeArea === 'ANOTADOR';
  const isLinkedToPayingEntity = isParticular || isAutonomousArea
    ? false
    : await hasActiveLinkedCtAccess(opts.memberships);
  const hasActivePaidPlan = await hasPersonalActiveSubscription(opts.userId);

  return calculateBillingState({
    role: opts.role,
    activeContextId: opts.activeContextId,
    activeArea: opts.activeArea,
    isLinkedToPayingEntity,
    isBillingExempt: false,
    hasActivePaidPlan,
    matchesCount,
    accountCreatedAt: opts.createdAt,
  });
}
