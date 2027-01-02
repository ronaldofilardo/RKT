import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { evaluateNextPriceAdjustment, type AdjustmentUrgency } from '@/domain/ipca-adjustment-rules';
import type { RawFinancialSubscription, RawFinancialUserData } from './users-financial-types';

export function buildBaseUserItem(user: RawFinancialUserData) {
  return {
    id: user.id, subscriptionId: null as string | null, name: user.name, email: user.email,
    cpf: user.cpf, role: user.role, profiles: user.profiles?.length ? user.profiles : [user.role],
    createdAt: user.createdAt.toISOString(), clubName: user.clubName,
    planTier: null as string | null, cycle: null as 'MONTHLY' | 'YEARLY' | null,
    billingType: null as string | null, monthlyFee: 0, dueDate: null as string | null,
    nextAdjustmentAt: null as string | null, daysUntilAdjustment: null as number | null,
    adjustmentUrgency: 'NONE' as AdjustmentUrgency, reajusteNotifiedAt: null as string | null,
    matchesUsed: user.matchesCount, matchesLimit: null as number | null, daysRemaining: null as number | null,
    isClubOnlyMember: Boolean(user.isClubOnlyMember),
    coveredByLabel: user.coveredByLabel ?? null,
    exemptionTargetType: user.exemptionTargetType ?? null,
    exemptionTargetId: user.exemptionTargetId ?? null,
    exemptionSummary: user.exemptionSummary ?? null,
    feeDiscountSummary: user.feeDiscountSummary ?? null,
  };
}

export type BaseFinancialUserItem = ReturnType<typeof buildBaseUserItem>;

export function mapActiveOrPastDueSub(base: BaseFinancialUserItem, sub: RawFinancialSubscription) {
  const plan = BILLING_PLANS.find((p) => p.id === sub.planTier);
  const lastInvoice = sub.invoices?.[0];
  const monthlyFee = plan ? (sub.cycle === 'YEARLY' ? plan.yearlyPrice / 12 : plan.monthlyPrice) : 0;
  const isActiveSub = sub.status === 'ACTIVE';
  const adj = isActiveSub
    ? evaluateNextPriceAdjustment(sub.createdAt ?? null, sub.reajusteNotifiedAt ?? null)
    : { urgency: 'NONE' as AdjustmentUrgency, nextAdjustmentAt: null, daysUntilAdjustment: null };
  return {
    ...base, status: sub.status, subscriptionId: sub.id ?? null, planTier: sub.planTier,
    planName: plan?.name ?? sub.planTier, cycle: sub.cycle ?? null,
    billingType: lastInvoice?.billingType ?? null, monthlyFee,
    dueDate: sub.currentPeriodEnd?.toISOString() ?? lastInvoice?.dueDate?.toISOString() ?? null,
    nextAdjustmentAt: adj.nextAdjustmentAt, daysUntilAdjustment: adj.daysUntilAdjustment,
    adjustmentUrgency: adj.urgency, reajusteNotifiedAt: sub.reajusteNotifiedAt?.toISOString() ?? null,
    canCreateMatch: isActiveSub, message: isActiveSub ? 'Plano ativo com acesso ilimitado.' : 'Pagamento em atraso.',
  };
}

export function mapCanceledOrInactiveSub(base: BaseFinancialUserItem, sub: RawFinancialSubscription) {
  const plan = BILLING_PLANS.find((p) => p.id === sub.planTier);
  return {
    ...base, status: sub.status, subscriptionId: sub.id ?? null, planTier: sub.planTier,
    planName: plan?.name ?? sub.planTier, cycle: sub.cycle ?? null,
    billingType: sub.invoices?.[0]?.billingType ?? null, canCreateMatch: false, message: 'Assinatura encerrada.',
  };
}
