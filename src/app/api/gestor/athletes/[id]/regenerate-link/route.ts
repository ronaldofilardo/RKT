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
import { checkActiveGuardianAccount } from './regenerate-link-status.logic';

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

  return withAccessHandler(request, 'platform:memberships:manage', () => ({ ctId }), async ({ user }) => {
    try {
      const { id } = parsedParams.data;
      const playerCt = await prisma.playerCT.findFirst({
        where: { OR: [{ id }, { playerId: id }, { player: { userId: id } }], ctId },
        include: { player: { include: { user: true } } },
      });
      if (!playerCt) {
        return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo de atleta não encontrado' }, { status: 404 });
      }

      const minor = isMinor(playerCt.player.birthDate, new Date());
      const athleteActive = Boolean(playerCt.player.userId && playerCt.player.user?.mustChangePassword === false);
      const isConsented = minor ? await checkMinorConsentStatus(playerCt.player.id) : true;
      const guardianStatus = minor ? await checkActiveGuardianAccount(playerCt.player.id) : { guardianActive: true };
      const shouldIssueGuardian = minor && !(guardianStatus.guardianActive && isConsented);

      if (athleteActive && !shouldIssueGuardian) {
        return NextResponse.json(
          { error: 'ACCOUNT_ALREADY_ACTIVE', message: 'Esta conta já possui senha própria. O usuário deve usar a recuperação de senha.' },
          { status: 403 },
        );
      }

      let userId = playerCt.player.userId;
      let userEmail = playerCt.player.user?.email ?? null;
      if (!athleteActive && !userId) {
        const provisioned = await provisionAthleteAccount({ ctId, issuedByUserId: user.id, player: playerCt.player });
        if (!provisioned.ok) {
          return NextResponse.json({ error: provisioned.error, message: provisioned.message }, { status: provisioned.status });
        }
        userId = provisioned.userId;
        userEmail = provisioned.email;
      }

      const athleteLink = !athleteActive && userId
        ? await issueAthleteLink({ ctId, userId, userEmail })
        : { token: '', expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) };

      let guardianNoticeToken: string | undefined;
      let guardianName = guardianStatus.guardianName;
      if (shouldIssueGuardian) {
        const notice = await issueGuardianNoticeForMinor({
          ctId, playerId: playerCt.player.id, issuedByUserId: user.id, expiresAt: athleteLink.expiresAt,
        });
        guardianNoticeToken = notice.guardianNoticeToken;
        guardianName = notice.guardianName ?? guardianName;
      }

      return NextResponse.json({
        message: 'Link de acesso regenerado.',
        token: athleteLink.token,
        expiresAt: athleteLink.expiresAt,
        isMinor: minor,
        isConsented,
        athleteActive,
        guardianActive: minor ? guardianStatus.guardianActive : undefined,
        guardianNoticeToken,
        guardianName,
        minorName: playerCt.player.name,
        playerId: playerCt.player.id,
      });
    } catch (error) {
      logger.error('[ATHLETE REGENERATE LINK]', error);
      return reportApiError(error);
    }
  });
}
