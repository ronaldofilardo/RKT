import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { invalidateCtAccessCache } from '@/services/ct-billing-guard';

export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  billingExempt: z.boolean(),
});

/** Ativa ou revoga imediatamente a isenção administrativa de cobrança de um CT. */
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

      const item = await prisma.trainingCenter.update({
        where: { id },
        data: {
          billingExempt: body.billingExempt,
          billingExemptRevokedAt: null,
          billingExemptNotifiedAt: null,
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

      await prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          action: body.billingExempt ? 'BILLING_EXEMPT_GRANTED' : 'BILLING_EXEMPT_REVOKED',
          resourceType: 'TrainingCenter',
          resourceId: id,
          ctId: id,
        },
      });
      invalidateCtAccessCache(id);

      return NextResponse.json({ item }, { status: 200 });
    } catch (error) {
      logger.error('[ADMIN CLUB BILLING EXEMPT PATCH]', error);
      return reportApiError(error);
    }
  });
}
