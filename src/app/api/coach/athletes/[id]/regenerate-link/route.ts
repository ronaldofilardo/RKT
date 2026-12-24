import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { assertCtWritable } from '@/services/ct-billing-guard';
import { ensureAthleteUserAccount } from '@/services/athlete-provision.logic';
import { issueAthleteFirstAccessLink } from '@/services/athlete-first-access-link.logic';
import { assertMinorHasGuardianConsent } from './minor-consent-guard.logic';

async function checkCoachCanManageAthlete(userId: string, player: {
  createdByUserId: string | null;
  playerCts: Array<{ status: string; ctId: string }>;
  coachAthleteLinks: Array<{ coachUserId: string; status: string }>;
}) {
  const coachMemberships = await prisma.membership.findMany({
    where: { userId, status: 'ACTIVE', kind: { in: ['TREINADOR', 'GESTOR'] } },
    select: { ctId: true },
  });
  const coachCtIds = coachMemberships.map((m) => m.ctId).filter((c): c is string => Boolean(c));
  const activePlayerCts = player.playerCts.filter((pct) => pct.status === 'ACTIVE');
  const allowed = player.createdByUserId === userId
    || player.coachAthleteLinks.some((l) => l.coachUserId === userId && l.status === 'ACTIVE')
    || activePlayerCts.some((pct) => coachCtIds.includes(pct.ctId));
  return { allowed, athleteCtId: activePlayerCts[0]?.ctId ?? coachCtIds[0] ?? null };
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getAccessUserFromRequest(request);
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED', message: 'Token requerido' }, { status: 401 });
    const dbUser = await prisma.user.findUnique({ where: { id: user.id }, select: { isActive: true } });
    if (dbUser && !dbUser.isActive) return NextResponse.json({ error: 'FORBIDDEN', message: 'Conta inativa' }, { status: 403 });

    const { id } = await params;
    const player = await prisma.player.findUnique({ where: { id }, include: { user: true, playerCts: true, coachAthleteLinks: true } });
    if (!player) return NextResponse.json({ error: 'NOT_FOUND', message: 'Atleta não encontrado' }, { status: 404 });

    const access = await checkCoachCanManageAthlete(user.id, player);
    if (!access.allowed) return NextResponse.json({ error: 'FORBIDDEN', message: 'Sem permissão para este atleta' }, { status: 403 });

    const blocked = await assertCtWritable(access.athleteCtId);
    if (blocked) return blocked;
    const minorBlocked = await assertMinorHasGuardianConsent(player);
    if (minorBlocked) return minorBlocked;
    if (player.userId && player.user?.mustChangePassword === false) {
      return NextResponse.json({ error: 'ACCOUNT_ALREADY_ACTIVE', message: 'Esta conta já possui senha própria. O usuário deve usar a recuperação de senha.' }, { status: 403 });
    }

    const userId = player.userId ?? (await ensureAthleteUserAccount({
      playerId: player.id, name: player.name, cpf: player.user?.cpf ?? player.cpf,
      email: player.email, birthDate: player.birthDate, athleteCode: player.athleteCode, ctId: access.athleteCtId,
    })).userId;
    const { token, expiresAt } = await issueAthleteFirstAccessLink({
      userId, userEmail: player.user?.email ?? player.email ?? null, ctId: access.athleteCtId, issuedByUserId: user.id,
    });
    return NextResponse.json({ message: 'Link de primeiro acesso gerado com sucesso.', token, expiresAt });
  } catch (error) {
    logger.error('[COACH ATHLETE REGENERATE LINK]', error);
    return reportApiError(error);
  }
}
