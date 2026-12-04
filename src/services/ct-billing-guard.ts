import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateBillingState } from '@/core/billing/quota-engine.logic';
import { isCtBillingExemptActive } from '@/domain/billing-exempt-rules';

export type CtAccessLevel = 'FULL' | 'EXEMPT' | 'READ_ONLY' | 'NOT_FOUND';

/**
 * Resolve o nível de acesso operacional do CT/clube.
 * READ_ONLY indica período de degustação encerrado sem assinatura ativa.
 */
export async function resolveCtAccessLevel(ctId: string): Promise<CtAccessLevel> {
  if (typeof prisma.trainingCenter?.findUnique !== 'function') {
    return 'FULL';
  }

  const ct = await prisma.trainingCenter.findUnique({
    where: { id: ctId },
    select: {
      billingExempt: true,
      billingExemptRevokedAt: true,
      createdAt: true,
      subscriptions: {
        where: { status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
        orderBy: { updatedAt: 'desc' },
        select: { id: true, status: true, pastDueSince: true },
        take: 1,
      },
    },
  });

  if (!ct) return 'NOT_FOUND';

  const latestSub = ct.subscriptions[0];
  const billing = calculateBillingState({
    activeArea: 'GESTOR',
    activeContextId: `ct_${ctId}`,
    isBillingExempt: isCtBillingExemptActive(ct),
    hasActivePaidPlan: latestSub?.status === 'ACTIVE',
    subscriptionStatus: latestSub?.status ?? null,
    pastDueSince: latestSub?.pastDueSince ?? null,
    matchesCount: 0,
    accountCreatedAt: ct.createdAt,
  });

  if (billing.status === 'EXEMPT') return 'EXEMPT';
  if (billing.status === 'EXPIRED' || billing.status === 'PAST_DUE' || billing.status === 'INACTIVE') {
    return 'READ_ONLY';
  }
  return 'FULL';
}

export function denyReadOnly(
  message = 'Clube em modo consulta. Assine para liberar esta ação.',
): NextResponse {
  return NextResponse.json(
    { error: 'READ_ONLY_MODE', message },
    { status: 403 },
  );
}

/** Retorna NextResponse 403 se o CT estiver em modo consulta, ou null se liberado. */
export async function assertCtWritable(
  ctId: string | null | undefined,
  message?: string,
): Promise<NextResponse | null> {
  if (!ctId) return null;
  const level = await resolveCtAccessLevel(ctId);
  if (level === 'READ_ONLY') {
    return denyReadOnly(message);
  }
  return null;
}

/** Verifica se algum CT vinculado como TREINADOR possui acesso operacional ativo. */
export async function hasActiveLinkedCtAccess(
  memberships: Array<{ kind: string; ctId: string | null; status: string }>,
): Promise<boolean> {
  const coachCtIds = memberships
    .filter((m) => m.kind === 'TREINADOR' && m.status === 'ACTIVE' && m.ctId)
    .map((m) => m.ctId as string);

  if (coachCtIds.length === 0) return false;
  if (typeof prisma.trainingCenter?.findUnique !== 'function') return true;

  const levels = await Promise.all(coachCtIds.map((id) => resolveCtAccessLevel(id)));
  return levels.some((level) => level === 'FULL' || level === 'EXEMPT');
}

/** Resolve o ctId ativo apenas quando o contexto não é PARTICULAR nem ATLETA. */
export function resolveActiveCtId(
  activeContextId: string | null | undefined,
  activeArea: string | null | undefined,
  memberships: Array<{ kind: string; ctId: string | null; status: string }>,
): string | null {
  if (activeContextId === 'PARTICULAR' || activeArea === 'TREINADOR_AVULSO' || activeArea === 'ATLETA') {
    return null;
  }
  if (activeContextId) {
    return activeContextId.startsWith('ct_') ? activeContextId.slice(3) : activeContextId;
  }
  if (activeArea === 'GESTOR') {
    return memberships.find((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && m.ctId)?.ctId ?? null;
  }
  return null;
}

/** Verifica se o usuário possui assinatura particular ativa (ctId nulo). */
export async function hasPersonalActiveSubscription(userId: string): Promise<boolean> {
  if (typeof prisma.subscription?.findFirst !== 'function') return false;
  const sub = await prisma.subscription.findFirst({
    where: { userId, ctId: null, status: 'ACTIVE' },
    select: { id: true },
  });
  return Boolean(sub);
}
