import { prisma } from '@/lib/prisma';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { loadTargetExemptionState, type TargetExemptionState } from './billing-exemption-eval.service';
import { findFamilyHolderUserId, isPlayerCoveredByFamilyQuota } from './athlete-guardian-billing-quota.logic';
import type { BillingAccountState } from '@/types/billing';

export interface GuardianLinkedAthleteBillingInput {
  userId?: string;
  activeArea: string | null;
  playerId?: string | null;
  userBillingExempt?: boolean;
  personalMatchesCount: number;
  userCreatedAt: Date;
  preloadedUserEx?: TargetExemptionState | null;
}

async function hasActivePersonalExemption(opts: GuardianLinkedAthleteBillingInput): Promise<boolean> {
  if (!opts.userBillingExempt) return false;
  const ex = opts.preloadedUserEx ?? (opts.userId ? await loadTargetExemptionState({ userId: opts.userId }) : null);
  const hasPolicy = Boolean(ex?.accessEvaluation || ex?.trialBlockedByExemption);
  return Boolean(ex?.accessEvaluation?.active || !hasPolicy);
}

async function resolveHolderEffectivePlan(
  holderUserId: string,
): Promise<{ planTier: string; viaExemption: boolean } | null> {
  const activeSub = await prisma.subscription?.findFirst?.({
    where: { userId: holderUserId, ctId: null, playerId: null, status: 'ACTIVE' },
    select: { planTier: true },
    orderBy: { updatedAt: 'desc' },
  });
  if (activeSub?.planTier) return { planTier: activeSub.planTier, viaExemption: false };
  const guardianEx = await loadTargetExemptionState({ userId: holderUserId });
  if (guardianEx.accessEvaluation?.active && guardianEx.accessGrant?.grantedPlanTier === 'FAMILY') {
    return { planTier: 'FAMILY', viaExemption: true };
  }
  return null;
}

/**
 * Concede acesso Atleta Pro ao dependente (menor sob tutela ou beneficiário 18+ Família)
 * cujo titular possui plano `RESPONSAVEL` com cota de dependentes > 0 (ex.: `FAMILY`, teto 3).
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
  if (dependentQuota <= 0) return null;

  const isCovered = await isPlayerCoveredByFamilyQuota(holderUserId, opts.playerId, dependentQuota);
  if (!isCovered) return null;

  const planName = plan?.name ?? 'Família';
  return {
    ...calculateBillingState({
      activeArea: 'ATLETA',
      activeContextId: null,
      hasActivePaidPlan: true,
      matchesCount: opts.personalMatchesCount,
      accountCreatedAt: opts.userCreatedAt,
    }),
    planId: plan?.id ?? resolved.planTier,
    message: resolved.viaExemption
      ? `Acesso liberado pela isenção ${planName} do responsável.`
      : `Acesso liberado pelo plano ${planName} do responsável.`,
  };
}
