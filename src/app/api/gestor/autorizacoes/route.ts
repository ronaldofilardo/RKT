import { NextRequest, NextResponse } from 'next/server';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../_logic';

export const dynamic = 'force-dynamic';

/** Lista os vínculos e aceites de responsáveis para atletas menores vinculados ao CT. */
export async function GET(request: NextRequest) {
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const links = await withMinorTenantTx(
        { userId: user.id, ctId, activeArea: 'GESTOR' },
        (tx) =>
          tx.guardianLink.findMany({
            where: {
              status: 'ACTIVE',
              revokedAt: null,
              player: { playerCts: { some: { ctId, status: 'ACTIVE' } } },
            },
            orderBy: { createdAt: 'desc' },
            select: {
              id: true,
              relation: true,
              confirmedAt: true,
              createdAt: true,
              guardian: { select: { name: true } },
              player: {
                select: {
                  name: true,
                  consentRecords: { where: { revokedAt: null }, select: { purpose: true } },
                },
              },
            },
          }),
      );

      const items = links.map((link) => {
        const purposes = new Set(link.player.consentRecords.map((c) => c.purpose));
        return {
          id: link.id,
          playerName: link.player.name,
          guardianName: link.guardian.name,
          relation: link.relation ?? 'RESPONSAVEL',
          requestedAt: (link.confirmedAt ?? link.createdAt).toISOString(),
          consents: {
            DATA: purposes.has('DATA'),
            BROADCAST: purposes.has('BROADCAST'),
            STATS: purposes.has('STATS'),
          },
        };
      });

      return NextResponse.json({ items });
    } catch (error) {
      logger.error('[GESTOR AUTORIZACOES GET]', error);
      return reportApiError(error);
    }
  });
}
