import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getUserFromRequestScoped } from '@/lib/auth';
import { cancelarAssinaturaAsaas } from '@/lib/asaas/asaas-subscription.service';

export const dynamic = 'force-dynamic';

const CancelBodySchema = z.object({
  reason: z.string().trim().max(300).optional(),
}).optional();

/** F3: Cancelamento voluntário self-service de assinatura pessoal (ATLETA/TREINADOR/RESPONSAVEL). */
export async function POST(request: NextRequest) {
  try {
    const user = await getUserFromRequestScoped(request);
    if (!user) {
      return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token requerido.' }, { status: 401 });
    }
    const raw = await request.json().catch(() => ({}));
    const parsed = CancelBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
    }

    const activeSub = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        ctId: null,
        playerId: null,
        status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] },
      },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, planTier: true, cycle: true, status: true, asaasSubscriptionId: true },
    });

    if (!activeSub) {
      return NextResponse.json(
        { error: 'NOT_FOUND', message: 'Nenhuma assinatura pessoal ativa encontrada para cancelar.' },
        { status: 404 },
      );
    }

    if (activeSub.asaasSubscriptionId) {
      await cancelarAssinaturaAsaas(activeSub.asaasSubscriptionId).catch((err) => {
        logger.warn(`[SELF-SERVICE CANCEL] Falha ao cancelar no Asaas (${activeSub.asaasSubscriptionId}):`, err);
      });
    }

    const updated = await prisma.subscription.update({
      where: { id: activeSub.id },
      data: {
        status: 'CANCELED',
        rescissionReason: parsed.data?.reason || 'VOLUNTARY_SELF_CANCEL',
      },
      select: { id: true, status: true, rescissionReason: true },
    });

    await prisma.auditLog.create({
      data: {
        actorUserId: user.id,
        action: 'SUBSCRIPTION_SELF_CANCELED',
        resourceType: 'Subscription',
        resourceId: activeSub.id,
        meta: {
          planTier: activeSub.planTier,
          cycle: activeSub.cycle,
          previousStatus: activeSub.status,
          reason: updated.rescissionReason,
        },
      },
    }).catch(() => null);

    return NextResponse.json({ ok: true, subscription: updated });
  } catch (error) {
    logger.error('[BILLING SELF-SERVICE CANCEL]', error);
    return reportApiError(error);
  }
}
