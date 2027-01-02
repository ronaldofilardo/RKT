import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import { GRANTED_GUARDIAN_PLAN_LABELS, isGrantedGuardianPlanTier } from '@/core/billing/exemption-policy.types';
import {
  buildBaseUserItem,
  mapActiveOrPastDueSub,
  mapCanceledOrInactiveSub,
  type BaseFinancialUserItem,
} from './users-financial-sub-mapper.logic';
import type { RawFinancialSubscription, RawFinancialUserData } from './users-financial-types';

export type { RawFinancialSubscription, RawFinancialUserData };

function mapQuotaFallback(base: BaseFinancialUserItem, user: RawFinancialUserData) {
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

function mapExemptUserStatus(base: BaseFinancialUserItem, user: RawFinancialUserData) {
  const isClubExempt = user.exemptionTargetType === 'CT' || user.inheritedCoverage?.via === 'CT';
  const exemptPlanName = isGrantedGuardianPlanTier(user.exemptionGrantedPlanTier)
    ? `${GRANTED_GUARDIAN_PLAN_LABELS[user.exemptionGrantedPlanTier]} (Isento)`
    : (isClubExempt ? 'Isento (Clube)' : 'Isento');
  return {
    ...base, status: 'EXEMPT', planTier: user.exemptionGrantedPlanTier ?? null,
    planName: exemptPlanName, canCreateMatch: true,
    message: user.exemptionSummary ?? 'Conta isenta de cobrança.',
  };
}

function mapInheritedCoverageStatus(base: BaseFinancialUserItem, user: RawFinancialUserData) {
  const cov = user.inheritedCoverage;
  if (!cov) return null;
  return {
    ...base,
    status: cov.isExempt ? 'EXEMPT' : 'ACTIVE',
    planTier: cov.planTier ?? null,
    planName: cov.planName,
    exemptionSummary: cov.summary,
    coveredByLabel: cov.coveredByLabel,
    canCreateMatch: true,
    message: cov.summary ?? cov.planName,
  };
}

function mapNonSubscriptionStatus(base: BaseFinancialUserItem, user: RawFinancialUserData) {
  const subStatus = user.subscription?.status;
  if (user.isActive === false) {
    return { ...base, status: 'CLOSED', planTier: user.subscription?.planTier ?? null, planName: 'Conta Encerrada', canCreateMatch: false, message: 'Conta encerrada.' };
  }
  if (user.isBillingExempt === true) return mapExemptUserStatus(base, user);
  const inherited = mapInheritedCoverageStatus(base, user);
  if (inherited) return inherited;
  if (user.isExemptionExpired === true && subStatus !== 'ACTIVE' && subStatus !== 'PAST_DUE') {
    return { ...base, status: 'EXEMPTION_EXPIRED', planName: 'Isenção Vencida', canCreateMatch: false, message: 'Isenção vencida — requer renovação ou assinatura.' };
  }
  if (user.isBasicGuardian === true) {
    return { ...base, status: 'BASIC_GUARDIAN', planName: 'Conta Básica (ECA)', canCreateMatch: false, message: 'Supervisão ECA gratuita · sem anotação.' };
  }
  return null;
}

export function mapUserFinancialStatus(user: RawFinancialUserData) {
  const base = buildBaseUserItem(user);
  const special = mapNonSubscriptionStatus(base, user);
  if (special) return special;

  const sub = user.subscription;
  if (sub?.status === 'CANCELED' || sub?.status === 'INACTIVE') return mapCanceledOrInactiveSub(base, sub);
  if (user.isLinkedToClubPlan === true) return { ...base, status: 'ACTIVE', planName: 'Via clube', canCreateMatch: true, message: 'Acesso ativo via clube.' };
  if (sub?.status === 'ACTIVE' || sub?.status === 'PAST_DUE') return mapActiveOrPastDueSub(base, sub);
  return mapQuotaFallback(base, user);
}
