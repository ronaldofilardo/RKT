import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { loadTargetExemptionState } from '@/services/billing-exemption-eval.service';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';
import type { Actor } from '@/core/access';

const FORBIDDEN_TRIAL_MSG = 'Exclusão de partidas não está disponível durante o período de degustação.';
const denyTrialDelete = () => NextResponse.json({ error: 'TRIAL_DELETE_FORBIDDEN', message: FORBIDDEN_TRIAL_MSG }, { status: 403 });

function isPlatformActor(actor?: Actor): boolean {
  return Boolean(actor?.memberships.some((m) => m.status === 'ACTIVE' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE')));
}

async function checkClubTrialDelete(ctId: string): Promise<NextResponse | null> {
  if (typeof prisma.trainingCenter?.findUnique !== 'function') return null;
  const ct = await prisma.trainingCenter.findUnique({
    where: { id: ctId },
    select: {
      createdAt: true, billingExempt: true, billingExemptRevokedAt: true,
      subscriptions: {
        where: { status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
        orderBy: { updatedAt: 'desc' }, select: { status: true, pastDueSince: true }, take: 1,
      },
    },
  });
  if (!ct) return null;
  const sub = ct.subscriptions[0];
  const ctEx = await loadTargetExemptionState({ ctId });
  const hasPolicy = Boolean(ctEx.accessEvaluation || ctEx.trialBlockedByExemption);
  const state = calculateBillingState({
    activeArea: 'GESTOR', activeContextId: ctId,
    isBillingExempt: hasPolicy ? false : isCtBillingExemptActive(ct),
    accessExemption: ctEx.accessEvaluation, trialBlockedByExemption: ctEx.trialBlockedByExemption,
    hasActivePaidPlan: sub?.status === 'ACTIVE', subscriptionStatus: sub?.status ?? null,
    pastDueSince: sub?.pastDueSince ?? null, matchesCount: ctEx.accessEvaluation?.matchesUsed ?? 0,
    accountCreatedAt: ct.createdAt,
  });
  if (state.status === 'FREE_TRIAL' || (state.status === 'LAST_FREE' && !ctEx.accessEvaluation?.active)) {
    return denyTrialDelete();
  }
  return null;
}

const READ_ONLY_STATUSES = new Set(['PAST_DUE', 'INACTIVE', 'EXPIRED']);

async function checkUserTrialDelete(userId: string, actor?: Actor): Promise<NextResponse | null> {
  if (typeof prisma.user?.findUnique !== 'function' || typeof prisma.match?.count !== 'function') return null;
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      createdAt: true, role: true, billingExempt: true, canOperate: true,
      athleteProfile: { select: { id: true } },
      memberships: { where: { status: 'ACTIVE' }, select: { kind: true, ctId: true, status: true } },
    },
  });
  if (!dbUser || dbUser.role === 'ADMIN') return null;
  const billing = await resolveUserBillingState({
    userId, role: dbUser.role ?? 'ANNOTATOR', createdAt: dbUser.createdAt,
    userBillingExempt: Boolean(dbUser.billingExempt), canOperate: Boolean(dbUser.canOperate),
    playerId: dbUser.athleteProfile?.id ?? null,
    activeContextId: actor?.activeContextId ?? null, activeArea: actor?.activeArea ?? null,
    memberships: dbUser.memberships ?? [],
  });
  const isTrialBlocked = billing.status === 'FREE_TRIAL' || (billing.status === 'LAST_FREE' && !billing.exemptionKind);
  if (isTrialBlocked) return denyTrialDelete();
  if (READ_ONLY_STATUSES.has(billing.status) || !billing.canCreateMatch) {
    return NextResponse.json({ error: 'READ_ONLY_MODE', message: billing.message }, { status: 403 });
  }
  return null;
}

export async function assertNotTrialOnDelete(
  userId: string,
  ctId: string | null | undefined,
  actor?: Actor,
): Promise<NextResponse | null> {
  if (isPlatformActor(actor)) return null;
  if (ctId) return checkClubTrialDelete(ctId);
  return checkUserTrialDelete(userId, actor);
}
