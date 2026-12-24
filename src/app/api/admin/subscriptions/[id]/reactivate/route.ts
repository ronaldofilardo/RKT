import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';

export const dynamic = 'force-dynamic';

const ReactivateBodySchema = z.object({
  reason: z.string().trim().min(5).max(300),
  lateFeeSettled: z.boolean().optional(),
});

/** Reativa assinatura inativa/cancelada pós-D+60 mediante solicitação ao suporte (A.1 §6.4). */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, 'platform:ct:manage', null, async ({ user }) => {
    try {
      const { id } = await context.params;
      const body = await validatedRequest(request, ReactivateBodySchema);

      const existing = await prisma.subscription.findUnique({
        where: { id },
        select: {
          id: true, status: true, ctId: true, userId: true, cycle: true,
          pastDueSince: true,
          ct: { select: { closureStatus: true } },
        },
      });
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Assinatura não encontrada.' }, { status: 404 });
      }
      if (existing.ct?.closureStatus === 'APPROVED') {
        return NextResponse.json({ error: 'CLUB_CLOSED', message: 'Não é possível reativar assinatura de clube encerrado.' }, { status: 409 });
      }
      if (existing.status === 'ACTIVE') {
        return NextResponse.json({ error: 'ALREADY_ACTIVE', message: 'Assinatura já está ativa.' }, { status: 400 });
      }

      const nextEnd = new Date();
      if (existing.cycle === 'YEARLY') nextEnd.setFullYear(nextEnd.getFullYear() + 1);
      else nextEnd.setMonth(nextEnd.getMonth() + 1);

      const item = await prisma.subscription.update({
        where: { id },
        data: { status: 'ACTIVE', pastDueSince: null, inactivatedAt: null, rescissionReason: null, currentPeriodEnd: nextEnd },
        select: { id: true, status: true, ctId: true, userId: true, currentPeriodEnd: true },
      });

      if (existing.ctId) invalidateCtAccessCache(existing.ctId);

      await prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          ctId: existing.ctId,
          action: 'SUBSCRIPTION_REACTIVATED',
          resourceType: 'Subscription',
          resourceId: id,
          meta: { previousStatus: existing.status, reason: body.reason, lateFeeSettled: Boolean(body.lateFeeSettled) },
        },
      });

      return NextResponse.json({ item });
    } catch (error) {
      logger.error('[ADMIN SUBSCRIPTION REACTIVATE] Erro:', error);
      return reportApiError(error);
    }
  });
}
