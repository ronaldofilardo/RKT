import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

export const dynamic = 'force-dynamic';

/** Lista todos os clubes e academias (TrainingCenter) com status para o painel Admin. */
export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'platform:ct:manage', null, async () => {
    try {
      const items = await prisma.trainingCenter.findMany({
        orderBy: { name: 'asc' },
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
      return NextResponse.json({ items }, { status: 200 });
    } catch (error) {
      logger.error('[ADMIN CLUBS GET]', error);
      return reportApiError(error);
    }
  });
}
