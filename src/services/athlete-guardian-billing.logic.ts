import { prisma } from '@/lib/prisma';
import { fetchAllPlans } from '@/core/billing/plans-repository';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { loadTargetExemptionState, type TargetExemptionState } from './billing-exemption-eval.service';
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

/**
 * Concede acesso Atleta Pro ao dependente independente cujo responsável legal
 * possui assinatura ativa de plano `RESPONSAVEL` com cota de dependentes > 0
 * (ex.: `FAMILY`, teto 3 dependentes independentes por ordem de vínculo).
 */
export async function resolveGuardianLinkedAthleteBilling(
  opts: GuardianLinkedAthleteBillingInput,
): Promise<BillingAccountState | null> {
  if (opts.activeArea !== 'ATLETA' || !opts.playerId) return null;
  if (await hasActivePersonalExemption(opts)) return null;
  if (typeof prisma.guardianLink?.findFirst !== 'function') return null;

  const link = await prisma.guardianLink.findFirst({
    where: { playerId: opts.playerId, status: 'ACTIVE', revokedAt: null },
    select: { guardianUserId: true },
  });
  if (!link?.guardianUserId) return null;

  const activeSub = await prisma.subscription?.findFirst?.({
    where: { userId: link.guardianUserId, ctId: null, playerId: null, status: 'ACTIVE' },
    select: { planTier: true },
    orderBy: { updatedAt: 'desc' },
  });
  if (!activeSub?.planTier) return null;

  const plans = await fetchAllPlans();
  const plan = plans.find((p) => p.id === activeSub.planTier && p.isActive !== false);
  const dependentQuota = plan?.target === 'RESPONSAVEL' ? (plan.quotaAthletes ?? 0) : 0;
  if (dependentQuota <= 0) return null;

  const coveredLinks = await prisma.guardianLink.findMany({
    where: {
      guardianUserId: link.guardianUserId,
      status: 'ACTIVE',
      revokedAt: null,
      player: { playerCts: { none: { status: 'ACTIVE' } } },
    },
    orderBy: [{ confirmedAt: 'asc' }, { createdAt: 'asc' }],
    select: { playerId: true },
    take: dependentQuota,
  });

  const isCovered = coveredLinks.some((item) => item.playerId === opts.playerId);
  if (!isCovered) return null;

  return {
    ...calculateBillingState({
      activeArea: 'ATLETA',
      activeContextId: null,
      hasActivePaidPlan: true,
      matchesCount: opts.personalMatchesCount,
      accountCreatedAt: opts.userCreatedAt,
    }),
    planId: plan?.id ?? activeSub.planTier,
    message: `Acesso liberado pelo plano ${plan?.name ?? 'Família'} do responsável legal.`,
  };
}
