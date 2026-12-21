import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import type { AdminClubBillingState } from '@/services/adminClient.types';

export interface AdminClubBillingInput {
  billingExempt: boolean;
  billingExemptRevokedAt?: Date | null;
  createdAt: Date;
  subscriptions: Array<{
    planTier: string;
    cycle: string;
    status: string;
    pastDueSince: Date | null;
    currentPeriodEnd: Date | null;
  }>;
}

export function buildAdminClubBillingState(ct: AdminClubBillingInput): AdminClubBillingState {
  const sub = ct.subscriptions[0] ?? null;

  const billing = calculateBillingState({
    activeArea: 'GESTOR',
    activeContextId: 'ct_placeholder',
    isBillingExempt: isCtBillingExemptActive(ct),
    hasActivePaidPlan: sub?.status === 'ACTIVE',
    matchesCount: 0,
    accountCreatedAt: ct.createdAt,
  });

  let daysOverdue: number | null = null;
  if (sub?.pastDueSince) {
    const ms = Date.now() - new Date(sub.pastDueSince).getTime();
    daysOverdue = Math.floor(ms / (1000 * 60 * 60 * 24));
  }

  const finalStatus: AdminClubBillingState['status'] =
    sub?.status === 'PAST_DUE' ? 'PAST_DUE' : (billing.status as AdminClubBillingState['status']);

  return {
    status: finalStatus,
    daysRemaining: billing.daysRemaining,
    daysOverdue,
    pastDueSince: sub?.pastDueSince ? sub.pastDueSince.toISOString() : null,
    planTier: sub?.planTier ?? null,
    cycle: (sub?.cycle as 'MONTHLY' | 'YEARLY' | null) ?? null,
    currentPeriodEnd: sub?.currentPeriodEnd ? sub.currentPeriodEnd.toISOString() : null,
  };
}
