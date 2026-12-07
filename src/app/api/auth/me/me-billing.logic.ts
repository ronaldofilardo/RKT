import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { hasActiveLinkedCtAccess, hasPersonalActiveSubscription, resolveActiveCtId } from '@/services/ct-billing-guard';
import { resolveClubLinkedAthleteBilling } from '@/services/athlete-club-billing.logic';
import { findClosedAthleteClubNotice } from '@/services/athlete-closed-club-notice.logic';
import { getLatestPersonalSubscription, resolveCoachLinkedAthleteBilling } from '@/services/athlete-coach-billing.logic';
import type { BillingAccountState } from '@/types/billing';

export interface ResolveBillingOptions {
  userId: string;
  role: string;
  createdAt: Date;
  userBillingExempt?: boolean;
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

async function countBillingMatches(userId: string, ctId: string | null, isParticular: boolean): Promise<number> {
  if (!prisma.match?.count) return 0;
  if (ctId) return prisma.match.count({ where: { ctId, deletedAt: null } });
  const where = isParticular ? { createdByUserId: userId, ctId: null, deletedAt: null } : { createdByUserId: userId, deletedAt: null };
  return prisma.match.count({ where });
}

function buildCtBillingState(opts: ResolveBillingOptions, matchesCount: number): BillingAccountState {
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

async function resolveClosedNoticeIfApplicable(opts: ResolveBillingOptions, hasPaid: boolean) {
  if (opts.activeArea !== 'ATLETA' || opts.activeContextId !== 'PARTICULAR' || hasPaid || opts.userBillingExempt) return {};
  return findClosedAthleteClubNotice(opts.userId);
}

export async function resolveUserBillingState(opts: ResolveBillingOptions): Promise<BillingAccountState> {
  const isParticular = opts.activeContextId === 'PARTICULAR' || opts.activeArea === 'TREINADOR_AVULSO';
  const ctId = resolveActiveCtId(opts.activeContextId, opts.activeArea, opts.memberships);
  const matchesCount = await countBillingMatches(opts.userId, ctId, isParticular);
  if (ctId) return buildCtBillingState(opts, matchesCount);

  const clubBilling = await resolveClubLinkedAthleteBilling({
    userId: opts.userId, activeContextId: opts.activeContextId, activeArea: opts.activeArea,
    personalMatchesCount: matchesCount, userCreatedAt: opts.createdAt, userBillingExempt: opts.userBillingExempt,
  });
  if (clubBilling) return clubBilling;

  const coachBilling = await resolveCoachLinkedAthleteBilling({
    userId: opts.userId, activeArea: opts.activeArea, personalMatchesCount: matchesCount,
    userCreatedAt: opts.createdAt, userBillingExempt: opts.userBillingExempt,
  });
  if (coachBilling) return coachBilling;

  const isAutonomous = opts.activeArea === 'ATLETA' || opts.activeArea === 'ESPECTADOR' || opts.activeArea === 'ANOTADOR';
  const isLinkedToPayingEntity = isParticular || isAutonomous ? false : await hasActiveLinkedCtAccess(opts.memberships);
  const hasActivePaidPlan = await hasPersonalActiveSubscription(opts.userId);
  const latestSub = hasActivePaidPlan ? null : await getLatestPersonalSubscription(opts.userId);
  const closedNotice = await resolveClosedNoticeIfApplicable(opts, hasActivePaidPlan);

  const personalBilling = calculateBillingState({
    role: opts.role, activeContextId: opts.activeContextId, activeArea: opts.activeArea,
    isLinkedToPayingEntity, isBillingExempt: Boolean(opts.userBillingExempt), hasActivePaidPlan,
    subscriptionStatus: latestSub?.status ?? null, pastDueSince: latestSub?.pastDueSince ?? null,
    matchesCount, accountCreatedAt: opts.createdAt,
  });
  return { ...personalBilling, ...closedNotice };
}
