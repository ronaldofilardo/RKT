import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError, validatedRequest } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

export const dynamic = 'force-dynamic';

const BodySchema = z.object({
  billingExempt: z.boolean(),
});

/** Ativa ou reativa a cobrança (isento vs cobrança ativa) de um clube/academia. */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, 'platform:ct:manage', null, async () => {
    try {
      const { id } = await context.params;
      const body = await validatedRequest(request, BodySchema);

      const existing = await prisma.trainingCenter.findUnique({ where: { id }, select: { id: true } });
      if (!existing) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Clube ou academia não encontrado.' }, { status: 404 });
      }

      const item = await prisma.trainingCenter.update({
        where: { id },
        data: { billingExempt: body.billingExempt },
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          billingExempt: true,
          cnpj: true,
          legalName: true,
          email: true,
          phone: true,
        },
      });

      return NextResponse.json({ item }, { status: 200 });
    } catch (error) {
      logger.error('[ADMIN CLUB BILLING EXEMPT PATCH]', error);
      return reportApiError(error);
    }
  });
}
