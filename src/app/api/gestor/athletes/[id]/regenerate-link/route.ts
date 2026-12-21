import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../../../_logic';
import { provisionAthleteAccount } from '../../../athletes-provision.logic';
import { isMinor } from '@/core/access/age';
import { issueAthleteLink, issueGuardianNoticeForMinor, checkMinorConsentStatus } from './regenerate-link-issue.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsedParams = ParamsSchema.safeParse(await params);
  if (!parsedParams.success) {
    return NextResponse.json({ error: 'VALIDATION_ERROR', message: 'ID de atleta inválido', details: parsedParams.error.flatten() }, { status: 400 });
  }
  const ctId = await getGestorCtId(request);
  if (!ctId) return denyGestor('Gestor não encontrado');

  return withAccessHandler(
    request,
    'platform:memberships:manage',
    () => ({ ctId }),
    async ({ user }) => {
      try {
        const { id } = parsedParams.data;
        const playerCt = await prisma.playerCT.findFirst({
          where: { OR: [{ id }, { playerId: id }, { player: { userId: id } }], ctId },
          include: { player: { include: { user: true } } },
        });
        if (!playerCt) {
          return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo de atleta não encontrado' }, { status: 404 });
        }

        let userId = playerCt.player.userId;
        let userEmail = playerCt.player.user?.email ?? null;
        if (userId && playerCt.player.user?.mustChangePassword === false) {
          return NextResponse.json(
            { error: 'ACCOUNT_ALREADY_ACTIVE', message: 'Esta conta já possui senha própria. O usuário deve usar a recuperação de senha.' },
            { status: 403 },
          );
        }

        // Atleta vinculado ao CT sem conta de acesso (cadastro rápido/PROVISIONAL):
        // cria ou vincula a conta na hora para poder emitir o link de senha.
        if (!userId) {
          const provisioned = await provisionAthleteAccount({
            ctId,
            issuedByUserId: user.id,
            player: playerCt.player,
          });
          if (!provisioned.ok) {
            return NextResponse.json(
              { error: provisioned.error, message: provisioned.message },
              { status: provisioned.status },
            );
          }
          userId = provisioned.userId;
          userEmail = provisioned.email;
        }

        const { token, expiresAt } = await issueAthleteLink({ ctId, userId, userEmail });
        const minor = isMinor(playerCt.player.birthDate, new Date());
        let guardianNoticeToken: string | undefined;
        let guardianName: string | null | undefined;
        let isConsented = true;

        if (minor) {
          isConsented = await checkMinorConsentStatus(playerCt.player.id);
          const notice = await issueGuardianNoticeForMinor({
            ctId, playerId: playerCt.player.id, issuedByUserId: user.id, expiresAt,
          });
          guardianNoticeToken = notice.guardianNoticeToken;
          guardianName = notice.guardianName;
        }

        return NextResponse.json({
          message: 'Link de acesso regenerado.',
          token,
          expiresAt,
          isMinor: minor,
          isConsented,
          guardianNoticeToken,
          guardianName,
          minorName: playerCt.player.name,
          playerId: playerCt.player.id,
        });
      } catch (error) {
        logger.error('[ATHLETE REGENERATE LINK]', error);
        return reportApiError(error);
      }
    },
  );
}
