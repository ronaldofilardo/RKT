import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { isProtectedTarget } from '@/app/api/support/access-requests/support-access.logic';

export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  billingExempt: z.boolean(),
});

/** Ativa ou revoga imediatamente a isenção administrativa de cobrança de um usuário. */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(
    request,
    'platform:users:manage',
    async () => ({ targetsPlatform: await isProtectedTarget((await context.params).id) }),
    async ({ user }) => {
    try {
      const { id } = await context.params;
      const body = await validatedRequest(request, BodySchema);

      const existing = await prisma.user.findUnique({ where: { id }, select: { id: true } });
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Usuário não encontrado.' }, { status: 404 });
      }

      const item = await prisma.user.update({
        where: { id },
        data: { billingExempt: body.billingExempt },
        select: { id: true, name: true, email: true, billingExempt: true },
      });

      await prisma.auditLog.create({
        data: {
          actorUserId: user.id,
          action: body.billingExempt ? 'USER_BILLING_EXEMPT_GRANTED' : 'USER_BILLING_EXEMPT_REVOKED',
          resourceType: 'User',
          resourceId: id,
        },
      });

      return NextResponse.json({ item }, { status: 200 });
    } catch (error) {
      logger.error('[ADMIN USER BILLING EXEMPT PATCH]', error);
      return reportApiError(error);
    }
  });
}
