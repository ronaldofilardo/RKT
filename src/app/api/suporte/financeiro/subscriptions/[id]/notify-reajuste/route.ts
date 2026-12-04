import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAccessHandler } from '@/lib/access-handler';
import { reportApiError } from '@/lib/api.logic';

export const dynamic = 'force-dynamic';

/** Registra manualmente que o suporte enviou o aviso prévio de reajuste IPCA (≥ 30d). */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, 'finance:subscriptions:read', null, async ({ user }) => {
    try {
      const { id } = await context.params;
      const existing = await prisma.subscription.findUnique({
        where: { id },
        select: { id: true, ctId: true },
      });
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Assinatura não encontrada.' }, { status: 404 });
      }

      const now = new Date();
      const updated = await prisma.subscription.update({
        where: { id },
        data: { reajusteNotifiedAt: now },
        select: { id: true, reajusteNotifiedAt: true },
      });

      await prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          ctId: existing.ctId,
          action: 'IPCA_ADJUSTMENT_NOTIFIED',
          resourceType: 'Subscription',
          resourceId: id,
          meta: { notifiedAt: now.toISOString() },
        },
      });

      return NextResponse.json({ item: updated });
    } catch (error) {
      return reportApiError(error);
    }
  });
}
