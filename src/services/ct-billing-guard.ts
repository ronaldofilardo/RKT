import type { Prisma } from '@prisma/client';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';
import { loadTargetExemptionState } from './billing-exemption-eval.service';
import { EFFECTIVE_CT_SUBSCRIPTION_STATUSES } from './ct-subscription-select.logic';
import {
  getCachedCtAccess, getCachedCtReadOnlyMessage, invalidateCtAccessCache, normalizeCtLookupId, setCachedCtAccess,
} from './ct-billing-cache.logic';

export { invalidateCtAccessCache };
export { resolveActiveCtId, hasPersonalActiveSubscription } from './ct-billing-helpers.logic';

export type CtAccessLevel = 'FULL' | 'EXEMPT' | 'READ_ONLY' | 'NOT_FOUND';
type CtLookupDb = Pick<Prisma.TransactionClient, 'trainingCenter'>;

/** Resolve o nível de acesso operacional do CT/clube (cache TTL 60s). */
export async function resolveCtAccessLevel(ctId: string, db: CtLookupDb = prisma): Promise<CtAccessLevel> {
  if (typeof db.trainingCenter?.findUnique !== 'function') return 'FULL';
  const id = normalizeCtLookupId(ctId);
  const cached = getCachedCtAccess(id);
  if (cached) return cached;

  const ct = await db.trainingCenter.findUnique({
    where: { id },
    select: {
      billingExempt: true, billingExemptRevokedAt: true, createdAt: true,
      subscriptions: {
        where: { status: { in: EFFECTIVE_CT_SUBSCRIPTION_STATUSES } },
        orderBy: { updatedAt: 'desc' }, select: { id: true, status: true, pastDueSince: true }, take: 1,
      },
    },
  });
  if (!ct) {
    setCachedCtAccess(id, 'NOT_FOUND');
    return 'NOT_FOUND';
  }

  const latestSub = ct.subscriptions[0];
  const ctExemption = await loadTargetExemptionState({ ctId: id });
  const hasPolicyRecord = Boolean(ctExemption.accessEvaluation || ctExemption.trialBlockedByExemption);
  const billing = calculateBillingState({
    activeArea: 'GESTOR', activeContextId: `ct_${id}`,
    isBillingExempt: hasPolicyRecord ? false : isCtBillingExemptActive(ct),
    accessExemption: ctExemption.accessEvaluation, trialBlockedByExemption: ctExemption.trialBlockedByExemption,
    hasActivePaidPlan: latestSub?.status === 'ACTIVE', subscriptionStatus: latestSub?.status ?? null,
    pastDueSince: latestSub?.pastDueSince ?? null, matchesCount: ctExemption.accessEvaluation?.matchesUsed ?? 0,
    accountCreatedAt: ct.createdAt,
  });

  const level: CtAccessLevel = billing.status === 'EXEMPT'
    ? 'EXEMPT'
    : (billing.status === 'EXPIRED' || billing.status === 'PAST_DUE' || billing.status === 'INACTIVE')
      ? 'READ_ONLY'
      : 'FULL';
  const readOnlyMessage = level === 'READ_ONLY' && billing.exemptionKind === 'CYCLE_QUOTA_REACHED'
    ? billing.message
    : undefined;

  setCachedCtAccess(id, level, Date.now(), readOnlyMessage);
  return level;
}

export function denyReadOnly(
  message = 'Clube em modo consulta. Assine para liberar esta ação.',
): NextResponse {
  return NextResponse.json({ error: 'READ_ONLY_MODE', message }, { status: 403 });
}

/** Retorna NextResponse 403 se o CT estiver em modo consulta, ou null se liberado. */
export async function assertCtWritable(
  ctId: string | null | undefined,
  message?: string,
): Promise<NextResponse | null> {
  if (!ctId) return null;
  const level = await resolveCtAccessLevel(ctId);
  return level === 'READ_ONLY' ? denyReadOnly(message ?? getCachedCtReadOnlyMessage(ctId)) : null;
}

/** Verifica se algum CT vinculado como TREINADOR (ou o `activeCtId` informado) possui acesso operacional ativo. */
export async function hasActiveLinkedCtAccess(
  memberships: Array<{ kind: string; ctId: string | null; status: string }>,
  activeCtId?: string | null,
): Promise<boolean> {
  const coachCtIds = memberships
    .filter((m) => m.kind === 'TREINADOR' && m.status === 'ACTIVE' && m.ctId)
    .filter((m) => !activeCtId || m.ctId === activeCtId)
    .map((m) => m.ctId as string);

  if (coachCtIds.length === 0) return false;
  if (typeof prisma.trainingCenter?.findUnique !== 'function') return true;

  const levels = await Promise.all(coachCtIds.map((id) => resolveCtAccessLevel(id)));
  return levels.some((level) => level === 'FULL' || level === 'EXEMPT');
}
