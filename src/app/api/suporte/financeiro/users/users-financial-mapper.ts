import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { GRANTED_GUARDIAN_PLAN_LABELS, isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';
import { evaluateNextPriceAdjustment, type AdjustmentUrgency } from '@/domain/ipca-adjustment-rules';
import type { RawFinancialSubscription, RawFinancialUserData } from './users-financial-types';

export type { RawFinancialSubscription, RawFinancialUserData };

function buildBaseUserItem(user: RawFinancialUserData) {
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
    exemptionTargetType: user.exemptionTargetType ?? null,
    exemptionTargetId: user.exemptionTargetId ?? null,
    exemptionSummary: user.exemptionSummary ?? null,
    feeDiscountSummary: user.feeDiscountSummary ?? null,
  };
}

function mapActiveOrPastDueSub(base: ReturnType<typeof buildBaseUserItem>, sub: RawFinancialSubscription) {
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

function mapCanceledOrInactiveSub(base: ReturnType<typeof buildBaseUserItem>, sub: RawFinancialSubscription) {
  const plan = BILLING_PLANS.find((p) => p.id === sub.planTier);
  return {
    ...base, status: sub.status, subscriptionId: sub.id ?? null, planTier: sub.planTier,
    planName: plan?.name ?? sub.planTier, cycle: sub.cycle ?? null,
    billingType: sub.invoices?.[0]?.billingType ?? null, canCreateMatch: false, message: 'Assinatura encerrada.',
  };
}

function mapQuotaFallback(base: ReturnType<typeof buildBaseUserItem>, user: RawFinancialUserData) {
  const sub = user.subscription;
  const plan = sub ? BILLING_PLANS.find((p) => p.id === sub.planTier) : null;
  const quota = calculateBillingState({
    role: user.role, activeArea: user.activeArea, activeContextId: user.activeContextId,
    isLinkedToPayingEntity: user.isLinkedToPayingEntity, hasActivePaidPlan: false,
    matchesCount: user.matchesCount, accountCreatedAt: user.billingAccountCreatedAt ?? user.createdAt,
  });
  if (sub?.status === 'TRIAL') {
    return {
      ...base, status: 'TRIAL', subscriptionId: sub.id ?? null, planTier: sub.planTier,
      planName: plan?.name ?? sub.planTier, cycle: sub.cycle ?? null,
      billingType: sub.invoices?.[0]?.billingType ?? null,
      dueDate: sub.currentPeriodEnd?.toISOString() ?? sub.invoices?.[0]?.dueDate?.toISOString() ?? null,
      matchesLimit: quota.matchesLimit, daysRemaining: quota.daysRemaining,
      canCreateMatch: quota.canCreateMatch, message: quota.message,
    };
  }
  return {
    ...base, status: quota.status, planName: user.role === 'ADMIN' ? 'Administrador' : 'Degustação Gratuita',
    matchesUsed: quota.matchesUsed, matchesLimit: quota.matchesLimit,
    daysRemaining: quota.daysRemaining, canCreateMatch: quota.canCreateMatch, message: quota.message,
  };
}

export function mapUserFinancialStatus(user: RawFinancialUserData) {
  const base = buildBaseUserItem(user);
  const sub = user.subscription;
  if (user.isActive === false) return { ...base, status: 'CLOSED', planTier: sub?.planTier ?? null, planName: 'Conta Encerrada', canCreateMatch: false, message: 'Conta encerrada.' };
  if (user.isBillingExempt === true) {
    const exemptPlanName = isGrantedGuardianPlanTier(user.exemptionGrantedPlanTier)
      ? `${GRANTED_GUARDIAN_PLAN_LABELS[user.exemptionGrantedPlanTier]} (Isento)`
      : (user.clubName ? 'Isento (Clube)' : 'Isento');
    return { ...base, status: 'EXEMPT', planTier: user.exemptionGrantedPlanTier ?? null, planName: exemptPlanName, canCreateMatch: true, message: user.exemptionSummary ?? 'Conta isenta de cobrança.' };
  }
  if (user.isExemptionExpired === true && sub?.status !== 'ACTIVE' && sub?.status !== 'PAST_DUE') {
    return { ...base, status: 'EXEMPTION_EXPIRED', planName: 'Isenção Vencida', canCreateMatch: false, message: 'Isenção vencida — requer renovação ou assinatura.' };
  }
  if (user.isBasicGuardian === true) return { ...base, status: 'BASIC_GUARDIAN', planName: 'Conta Básica (ECA)', canCreateMatch: false, message: 'Supervisão ECA gratuita · sem anotação.' };
  if (sub?.status === 'CANCELED' || sub?.status === 'INACTIVE') return mapCanceledOrInactiveSub(base, sub);
  if (user.isLinkedToClubPlan === true) return { ...base, status: 'ACTIVE', planName: 'Via clube', canCreateMatch: true, message: 'Acesso ativo via clube.' };
  if (sub?.status === 'ACTIVE' || sub?.status === 'PAST_DUE') return mapActiveOrPastDueSub(base, sub);
  return mapQuotaFallback(base, user);
}
