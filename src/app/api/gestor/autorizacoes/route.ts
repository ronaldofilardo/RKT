import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../_logic';

export const dynamic = 'force-dynamic';

const ConsentsSchema = z
  .object({ DATA: z.boolean(), BROADCAST: z.boolean(), STATS: z.boolean() })
  .catch({ DATA: false, BROADCAST: false, STATS: false });

/** Lista todos os aceites de responsáveis para atletas menores vinculados ao CT. */
export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async () => {
    try {
      const requests = await prisma.guardianRequest.findMany({
        where: {
          player: {
            memberships: {
              some: { ctId, status: 'ACTIVE' },
            },
          },
        },
        orderBy: { requestedAt: 'desc' },
        select: {
          id: true,
          relation: true,
          requestedAt: true,
          consents: true,
          guardianName: true,
          player: { select: { name: true } },
        },
      });

      const items = requests.map((r) => ({
        id: r.id,
        playerName: r.player.name,
        guardianName: r.guardianName,
        relation: r.relation,
        requestedAt: r.requestedAt.toISOString(),
        consents: ConsentsSchema.parse(r.consents),
      }));

      return NextResponse.json({ items });
    } catch (error) {
      logger.error('[GESTOR AUTORIZACOES GET]', error);
      return reportApiError(error);
    }
  });
}
