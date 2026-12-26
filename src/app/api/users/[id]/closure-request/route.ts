import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { flexibleIdValidator } from '@/schemas/common';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { bumpSessionVersion } from '@/services/accessService';
import { writeAuditLog } from '@/services/audit-log.service';
import { cancelarAssinaturaAsaas } from '@/lib/asaas/asaas-subscription.service';
import { computeGraceScheduledFor, resolveAccountClosureState } from '@/domain/account-closure-grace-rules';
import { checkSelfAnonymizeAllowed } from '../anonymize/self-anonymize-guard.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

async function cancelActiveSubscriptionForClosure(userId: string): Promise<void> {
  const sub = await prisma.subscription.findFirst({
    where: { userId, ctId: null, playerId: null, status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] } },
    orderBy: { updatedAt: 'desc' },
    select: { id: true, asaasSubscriptionId: true },
  });
  if (!sub) return;
  if (sub.asaasSubscriptionId) {
    await cancelarAssinaturaAsaas(sub.asaasSubscriptionId).catch((err) => {
      logger.warn(`[CLOSURE REQUEST] Falha ao cancelar assinatura Asaas (${sub.asaasSubscriptionId}):`, err);
    });
  }
  await prisma.subscription.update({
    where: { id: sub.id },
    data: { status: 'CANCELED', rescissionReason: 'ACCOUNT_CLOSURE_REQUESTED' },
  });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsed = ParamsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  const { id } = parsed.data;
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  if (user.id !== id) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });

  const blocked = await checkSelfAnonymizeAllowed(id);
  if (blocked) return blocked;

  const now = new Date();
  const scheduledFor = computeGraceScheduledFor(now);
  await cancelActiveSubscriptionForClosure(id);
  await prisma.user.update({
    where: { id },
    data: { deletionRequestedAt: now, deletionScheduledFor: scheduledFor },
  });
  await bumpSessionVersion(id);
  await writeAuditLog({
    actorUserId: id,
    action: 'USER_CLOSURE_REQUESTED',
    resourceType: 'User',
    resourceId: id,
    meta: { scheduledFor: scheduledFor.toISOString() },
  });

  return NextResponse.json({ ok: true, deletionRequestedAt: now.toISOString(), deletionScheduledFor: scheduledFor.toISOString() });
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsed = ParamsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  const { id } = parsed.data;
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  if (user.id !== id) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });

  const row = await prisma.user.findUnique({
    where: { id },
    select: { isActive: true, deletionRequestedAt: true, deletionScheduledFor: true },
  });
  if (!row) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  if (resolveAccountClosureState(row) !== 'GRACE') {
    return NextResponse.json({ error: 'CONFLICT', message: 'A carência de arrependimento não está mais ativa.' }, { status: 409 });
  }

  await prisma.user.update({
    where: { id },
    data: { deletionRequestedAt: null, deletionScheduledFor: null },
  });
  await writeAuditLog({ actorUserId: id, action: 'USER_CLOSURE_CANCELED', resourceType: 'User', resourceId: id });
  return NextResponse.json({ ok: true, closureState: 'ACTIVE' });
}
