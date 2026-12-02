import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { computePoolStats } from '@/core/stats/pool-stats.logic';
import { getGestorCtId, denyGestor } from '../../_logic';

export const dynamic = 'force-dynamic';

/** Retorna estatísticas agregadas anônimas do CT conforme thresholds configurados no plano. */
export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const sub = await prisma.subscription.findFirst({
        where: { ctId, status: { not: 'CANCELED' } },
        orderBy: { createdAt: 'desc' },
        select: { planTier: true },
      });

      const plan = sub?.planTier
        ? await prisma.plan.findUnique({
            where: { tierCode: sub.planTier },
            select: { poolMinGames: true, poolMinAthletes: true },
          })
        : null;

      const result = await computePoolStats({
        ctId,
        poolMinGames: plan?.poolMinGames ?? 10,
        poolMinAthletes: plan?.poolMinAthletes ?? 10,
      });

      return NextResponse.json(result);
    } catch (error) {
      logger.error('[GESTOR POOL STATS GET]', error);
      return reportApiError(error);
    }
  });
}
