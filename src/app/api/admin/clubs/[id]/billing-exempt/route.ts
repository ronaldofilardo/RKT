import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { computeBillingExemptRevocationDate } from '@/domain/billing-exempt-rules';

export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  billingExempt: z.boolean(),
});

/** Ativa ou agenda revogação (aviso prévio de 30 dias, A.1 cl. 11.2) da isenção de um CT. */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, 'platform:ct:manage', null, async ({ user }) => {
    try {
      const { id } = await context.params;
      const body = await validatedRequest(request, BodySchema);

      const existing = await prisma.trainingCenter.findUnique({ where: { id }, select: { id: true, name: true } });
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Clube ou academia não encontrado.' }, { status: 404 });
      }

      const now = new Date();
      const revokedAt = body.billingExempt ? null : computeBillingExemptRevocationDate(now);
      const notifiedAt = body.billingExempt ? null : now;

      const item = await prisma.trainingCenter.update({
        where: { id },
        data: {
          billingExempt: body.billingExempt,
          billingExemptRevokedAt: revokedAt,
          billingExemptNotifiedAt: notifiedAt,
        },
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          billingExemptNotifiedAt: true,
          cnpj: true,
          legalName: true,
          email: true,
          phone: true,
        },
      });

      if (!body.billingExempt && revokedAt) {
        const gestores = await prisma.membership.findMany({
          where: { ctId: id, kind: 'GESTOR', status: 'ACTIVE' },
          select: { userId: true },
        });
        if (gestores.length > 0) {
          await prisma.notification.createMany({
            data: gestores.map((g) => ({
              recipientId: g.userId,
              type: 'BILLING_EXEMPT_REVOKED',
              payload: {
                ctId: id,
                ctName: existing.name,
                revokedAt: revokedAt.toISOString(),
                message: `A isenção administrativa do clube ${existing.name} será revogada em 30 dias (${revokedAt.toLocaleDateString('pt-BR')}).`,
              },
            })),
          });
        }
      }

      await prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          action: body.billingExempt ? 'BILLING_EXEMPT_GRANTED' : 'BILLING_EXEMPT_REVOCATION_SCHEDULED',
          resourceType: 'TrainingCenter',
          resourceId: id,
          ctId: id,
          meta: revokedAt ? { billingExemptRevokedAt: revokedAt.toISOString() } : undefined,
        },
      });

      return NextResponse.json({ item }, { status: 200 });
    } catch (error) {
      logger.error('[ADMIN CLUB BILLING EXEMPT PATCH]', error);
      return reportApiError(error);
    }
  });
}
