import { NextRequest, NextResponse } from 'next/server';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const result = await withMinorTenantTx(
        { userId: user.id, activeArea: 'RESPONSAVEL' },
        async (tx) => {
          const link = await tx.guardianLink.findUnique({
            where: { id },
            include: { player: { select: { userId: true } } },
          });
          if (!link) return { status: 404 as const, body: { error: 'NOT_FOUND', message: 'Vínculo não encontrado' } };
          if (link.player.userId && link.player.userId === user.id) {
            return { status: 403 as const, body: { error: 'FORBIDDEN', message: 'O atleta não pode confirmar o próprio vínculo' } };
          }
          if (link.guardianUserId !== user.id) {
            return { status: 403 as const, body: { error: 'FORBIDDEN', message: 'Apenas o responsável indicado pode confirmar' } };
          }
          const updated = await tx.guardianLink.update({
            where: { id },
            data: { confirmedAt: new Date(), status: 'ACTIVE' },
          });
          return { status: 200 as const, body: updated };
        },
      );
      return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
      logger.error('[GUARDIAN LINK CONFIRM POST]', error);
      return reportApiError(error);
    }
  });
}
