import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { buildAdminClubBillingState } from './clubs-route.logic';

export const dynamic = 'force-dynamic';

/** Lista todos os clubes e academias (TrainingCenter) com status e situação financeira para o painel Admin. */
export async function GET(request: NextRequest) {
  return withAccessHandler(request, 'platform:ct:manage', null, async () => {
    try {
      const rawLimit = Number(request.nextUrl.searchParams.get('limit') ?? '100');
      const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(Math.floor(rawLimit), 100) : 100;
      const cursor = request.nextUrl.searchParams.get('cursor')?.trim() || undefined;

      const rows = await prisma.trainingCenter.findMany({
        orderBy: [{ name: 'asc' }, { id: 'asc' }],
        take: limit + 1,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          cnpj: true,
          legalName: true,
          email: true,
          phone: true,
          createdAt: true,
          subscriptions: {
            where: { status: { in: ['TRIAL', 'ACTIVE', 'PAST_DUE'] } },
            select: {
              planTier: true,
              cycle: true,
              status: true,
              pastDueSince: true,
              currentPeriodEnd: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
        },
      });

      const hasMore = rows.length > limit;
      const cts = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore ? cts[cts.length - 1]?.id ?? null : null;

      const items = cts.map(({ createdAt, subscriptions, ...rest }) => ({
        ...rest,
        billingState: buildAdminClubBillingState({
          billingExempt: rest.billingExempt ?? false,
          billingExemptRevokedAt: rest.billingExemptRevokedAt ?? null,
          createdAt,
          subscriptions,
        }),
      }));

      return NextResponse.json({ items, nextCursor }, { status: 200 });
    } catch (error) {
      logger.error('[ADMIN CLUBS GET]', error);
      return reportApiError(error);
    }
  });
}
