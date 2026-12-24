import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { flexibleIdValidator } from '@/schemas/common';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';
import { getGestorCtId, denyGestor } from '../../../_logic';
import { isMinor } from '@/core/access/age';
import { checkMinorConsentStatus } from './regenerate-link-issue.logic';
import { checkActiveGuardianAccount } from './regenerate-link-status.logic';
import { resolveAthleteAndGuardianLinks } from './regenerate-link-resolve.logic';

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
      if (!playerCt) return NextResponse.json({ error: 'NOT_FOUND', message: 'Vínculo de atleta não encontrado' }, { status: 404 });

      const minor = isMinor(playerCt.player.birthDate, new Date());
      const athleteActive = Boolean(playerCt.player.userId && playerCt.player.user?.mustChangePassword === false);
      const isConsented = minor ? await checkMinorConsentStatus(playerCt.player.id) : true;
      const guardianStatus = minor ? await checkActiveGuardianAccount(playerCt.player.id) : { guardianActive: true };
      const shouldIssueGuardian = minor && !(guardianStatus.guardianActive && isConsented);

      if (athleteActive && !shouldIssueGuardian) {
        return NextResponse.json({ error: 'ACCOUNT_ALREADY_ACTIVE', message: 'Esta conta já possui senha própria. O usuário deve usar a recuperação de senha.' }, { status: 403 });
      }
      return await resolveAthleteAndGuardianLinks({
        ctId, issuedByUserId: user.id, player: playerCt.player, minor, athleteActive, isConsented, shouldIssueGuardian, guardianStatus,
      });
    } catch (error) {
      logger.error('[ATHLETE REGENERATE LINK]', error);
      return reportApiError(error);
    }
  });
}
