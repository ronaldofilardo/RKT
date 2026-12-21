import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import { canSelfAnonymize, isAdminOrSuporteActor } from '@/core/access/personal-data-guard.logic';
import { isClubOnlyPersonalData } from '@/core/access/club-only-personal-data.logic';

export async function checkSelfAnonymizeAllowed(userId: string): Promise<NextResponse | null> {
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      role: true,
      memberships: {
        where: { status: 'ACTIVE' },
        select: { kind: true, preset: true, ctId: true, status: true, ct: { select: { status: true } } },
      },
      athleteProfile: {
        select: {
          birthDate: true,
          playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } },
        },
      },
      guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { id: true }, take: 1 },
      coachAthleteLinks: {
        where: { status: 'ACTIVE' },
        select: { player: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } } } } },
      },
      createdPlayers: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } } } },
    },
  });

  if (!dbUser) return null;

  const memberships = dbUser.memberships ?? [];
  const isAdminOrSuporte = isAdminOrSuporteActor({ memberships }, dbUser.role);
  const isMinorAthlete = Boolean(
    dbUser.athleteProfile && isMinor(dbUser.athleteProfile.birthDate ?? null, new Date()),
  );
  const isClubOnly = isClubOnlyPersonalData(dbUser);
  const hasActiveGestorCt = memberships.some(
    (m) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && m.ct?.status === 'ACTIVE',
  );
  const hasActiveGuardianLink = (dbUser.guardianLinks ?? []).length > 0;

  const decision = canSelfAnonymize({
    isAdminOrSuporte,
    isMinorAthlete,
    isClubOnly,
    hasActiveGestorCt,
    hasActiveGuardianLink,
  });

  if (decision.allowed) return null;

  return NextResponse.json(
    { error: decision.status === 409 ? 'CONFLICT' : 'FORBIDDEN', message: decision.message },
    { status: decision.status },
  );
}
