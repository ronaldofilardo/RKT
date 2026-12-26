import { NextRequest, NextResponse } from 'next/server';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { isMinor } from '@/core/access/age';
import { executeGuardianHandoff } from '@/services/guardian-handoff.logic';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return withAccessHandler(request, 'report:view', null, async ({ user, actor }) => {
    try {
      const isPlatformStaff = actor.memberships.some(
        (m) => m.kind === 'PLATAFORMA' && m.status === 'ACTIVE' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
      );
      const result = await withMinorTenantTx(
        { userId: user.id, isPlatform: isPlatformStaff, activeArea: user.activeArea ?? null },
        async (tx) => {
          const link = await tx.guardianLink.findUnique({
            where: { id },
            include: { player: { select: { userId: true, birthDate: true } } },
          });
          if (!link) return { status: 404 as const, body: { error: 'NOT_FOUND', message: 'Vínculo não encontrado' } };
          const isGuardian = link.guardianUserId === user.id;
          const isAdultPlayerSelf =
            link.player.userId === user.id &&
            !isMinor(link.player.birthDate ? new Date(link.player.birthDate) : null);
          if (!isGuardian && !isAdultPlayerSelf && !isPlatformStaff) {
            return { status: 403 as const, body: { error: 'FORBIDDEN', message: 'Sem permissão para revogar este vínculo' } };
          }
          const updated = await executeGuardianHandoff(tx, {
            linkId: id,
            actorUserId: user.id,
            successor: null,
          });
          return { status: 200 as const, body: updated };
        },
      );
      return NextResponse.json(result.body, { status: result.status });
    } catch (error) {
      logger.error('[GUARDIAN LINK PATCH]', error);
      return reportApiError(error);
    }
  });
}
