import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { isMinor } from '@/core/access/age';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  return withAccessHandler(request, 'report:view', null, async ({ user, actor }) => {
    try {
      const link = await prisma.guardianLink.findUnique({
        where: { id },
        include: { player: { select: { userId: true, birthDate: true } } },
      });
      if (!link) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo não encontrado' }, { status: 404 });
      }

      const isGuardian = link.guardianUserId === user.id;
      const isAdultPlayerSelf =
        link.player.userId === user.id &&
        !isMinor(link.player.birthDate ? new Date(link.player.birthDate) : null);
      const isPlatformStaff = actor.memberships.some(
        (m) => m.kind === 'PLATAFORMA' && m.status === 'ACTIVE' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
      );

      if (!isGuardian && !isAdultPlayerSelf && !isPlatformStaff) {
        return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para revogar este vínculo' }, { status: 403 });
      }

      const updated = await prisma.guardianLink.update({
        where: { id },
        data: { revokedAt: new Date() },
      });
      return NextResponse.json(updated, { status: 200 });
    } catch (error) {
      logger.error('[GUARDIAN LINK PATCH]', error);
      return reportApiError(error);
    }
  });
}
