import { prisma } from '@/lib/prisma';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { loadTargetExemptionState, type TargetExemptionState } from './billing-exemption-eval.service';
import { findFamilyHolderUserId, isPlayerCoveredByFamilyQuota } from './athlete-guardian-billing-quota.logic';
import type { AccessGrantEvaluation } from '@/core/billing/exemption-policy.types';
import type { BillingAccountState } from '@/types/billing';

export interface GuardianLinkedAthleteBillingInput {
  userId?: string; activeArea: string | null; playerId?: string | null;
  userBillingExempt?: boolean; personalMatchesCount: number; userCreatedAt: Date;
  preloadedUserEx?: TargetExemptionState | null;
}

interface HolderPlanResolution {
  planTier: string; viaExemption: boolean; blockedEvaluation?: AccessGrantEvaluation;
}

async function hasActivePersonalExemption(opts: GuardianLinkedAthleteBillingInput): Promise<boolean> {
  if (!opts.userBillingExempt) return false;
  const ex = opts.preloadedUserEx ?? (opts.userId ? await loadTargetExemptionState({ userId: opts.userId }) : null);
  const hasPolicy = Boolean(ex?.accessEvaluation || ex?.trialBlockedByExemption);
  return Boolean(ex?.accessEvaluation?.active || !hasPolicy);
}

const closedFamilyEval = (): AccessGrantEvaluation => ({
  active: false, exhausted: true, cycleQuotaReached: false, exemptionKind: 'EXEMPT_ENDED',
  combineMode: 'OR', grantedPlanTier: 'FAMILY', cycleNumber: 1, cycleStartAt: new Date(0),
  cycleEndAt: null, matchesLimit: 0, matchesUsed: 0, daysRemaining: 0, isLastFree: false,
  message: 'A isenção do plano Família do responsável foi encerrada.',
});

async function resolveHolderEffectivePlan(holderUserId: string): Promise<HolderPlanResolution | null> {
  const activeSub = await prisma.subscription?.findFirst?.({
    where: { userId: holderUserId, ctId: null, playerId: null, status: 'ACTIVE' },
    select: { planTier: true }, orderBy: { updatedAt: 'desc' },
  });
  if (activeSub?.planTier) return { planTier: activeSub.planTier, viaExemption: false };
  const guardianEx = await loadTargetExemptionState({ userId: holderUserId });
  const ev = guardianEx.accessEvaluation;
  if (ev?.grantedPlanTier === 'FAMILY' && ev.active) return { planTier: 'FAMILY', viaExemption: true };
  if (ev?.grantedPlanTier === 'FAMILY' && (ev.cycleQuotaReached || ev.exhausted)) {
    return { planTier: 'FAMILY', viaExemption: true, blockedEvaluation: ev };
  }
  if (!ev && guardianEx.trialBlockedByExemption && guardianEx.lastClosedAccessPlanTier === 'FAMILY') {
    return { planTier: 'FAMILY', viaExemption: true, blockedEvaluation: closedFamilyEval() };
  }
  return null;
}

const buildBlockedFamilyState = (ev: AccessGrantEvaluation): BillingAccountState => ({
  status: 'EXPIRED', target: 'ATLETA_INDEPENDENTE', planId: 'FAMILY',
  matchesUsed: ev.matchesUsed, matchesLimit: ev.matchesLimit,
  daysRemaining: ev.daysRemaining, daysLimit: null, canCreateMatch: false, canAddAthletes: false,
  exemptionKind: ev.exemptionKind ?? 'EXEMPT_ENDED', message: ev.message,
});

/**
 * Concede (ou propaga bloqueio de) acesso ao dependente coberto pelo plano/isenção Família.
 */
export async function resolveGuardianLinkedAthleteBilling(
  opts: GuardianLinkedAthleteBillingInput,
): Promise<BillingAccountState | null> {
  if (opts.activeArea !== 'ATLETA' || !opts.playerId) return null;
  if (await hasActivePersonalExemption(opts)) return null;
  const holderUserId = await findFamilyHolderUserId(opts.playerId);
  if (!holderUserId) return null;
  const resolved = await resolveHolderEffectivePlan(holderUserId);
  if (!resolved) return null;
  const plans = await fetchAllPlans();
  const plan = plans.find((p) => p.id === resolved.planTier && p.isActive !== false);
  const dependentQuota = plan?.target === 'RESPONSAVEL' ? (plan.quotaAthletes ?? 0) : 0;
  if (dependentQuota <= 0 || !(await isPlayerCoveredByFamilyQuota(holderUserId, opts.playerId, dependentQuota))) return null;
  if (resolved.blockedEvaluation) return buildBlockedFamilyState(resolved.blockedEvaluation);

  const planName = plan?.name ?? 'Família';
  return {
    ...calculateBillingState({
      activeArea: 'ATLETA', activeContextId: null, hasActivePaidPlan: true,
      matchesCount: opts.personalMatchesCount, accountCreatedAt: opts.userCreatedAt,
    }),
    planId: plan?.id ?? resolved.planTier,
    message: resolved.viaExemption ? `Acesso liberado pela isenção ${planName} do responsável.` : `Acesso liberado pelo plano ${planName} do responsável.`,
  };
}
