import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { flexibleIdValidator } from '@/schemas/common';
import { getAccessUserFromRequest } from '@/lib/auth-credentials.logic';
import { isMinor } from '@/core/access/age';
import { canSelfAnonymize, isAdminOrSuporteActor } from '@/core/access/personal-data-guard.logic';
import { isClubOnlyPersonalData } from '@/core/access/club-only-personal-data.logic';
import { resolveAccountClosureState } from '@/domain/account-closure-grace-rules';
import { hasUserInProgressMatch } from '@/core/access/user-anonymize.logic';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const parsed = ParamsSchema.safeParse(await params);
  if (!parsed.success) return NextResponse.json({ error: 'VALIDATION_ERROR' }, { status: 400 });
  const { id } = parsed.data;
  const user = await getAccessUserFromRequest(request);
  if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  if (user.id !== id) return NextResponse.json({ error: 'FORBIDDEN' }, { status: 403 });

  const dbUser = await prisma.user.findUnique({
    where: { id },
    select: {
      role: true, isActive: true, deletionRequestedAt: true, deletionScheduledFor: true,
      memberships: { where: { status: 'ACTIVE' }, select: { kind: true, preset: true, ctId: true, status: true, ct: { select: { status: true } } } },
      athleteProfile: { select: { id: true, birthDate: true, playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } } } },
      guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { id: true, playerId: true, player: { select: { id: true, name: true, playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true } } } } } },
      coachAthleteLinks: { where: { status: 'ACTIVE' }, select: { player: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } } } } } },
      createdPlayers: { select: { playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } } } },
      subscriptions: { where: { ctId: null, playerId: null, status: { in: ['ACTIVE', 'TRIAL', 'PAST_DUE'] } }, select: { id: true, status: true, planTier: true }, take: 1 },
    },
  });
  if (!dbUser) return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });

  const memberships = dbUser.memberships ?? [];
  const decision = canSelfAnonymize({
    isAdminOrSuporte: isAdminOrSuporteActor({ memberships }, dbUser.role),
    isMinorAthlete: Boolean(dbUser.athleteProfile && isMinor(dbUser.athleteProfile.birthDate ?? null, new Date())),
    isClubOnly: isClubOnlyPersonalData(dbUser),
    hasActiveGestorCt: memberships.some((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && m.ct?.status === 'ACTIVE'),
    hasActiveGuardianLink: (dbUser.guardianLinks ?? []).length > 0,
  });
  const inProgress = await hasUserInProgressMatch(id, dbUser.athleteProfile?.id ?? null);

  return NextResponse.json({
    closureState: resolveAccountClosureState(dbUser),
    deletionRequestedAt: dbUser.deletionRequestedAt?.toISOString() ?? null,
    deletionScheduledFor: dbUser.deletionScheduledFor?.toISOString() ?? null,
    canRequest: decision.allowed,
    blockReason: decision.allowed ? null : decision.reason,
    blockMessage: decision.allowed ? null : decision.message,
    hasActiveSubscription: (dbUser.subscriptions ?? []).length > 0,
    hasInProgressMatch: inProgress,
    dependents: (dbUser.guardianLinks ?? []).map((l) => ({
      linkId: l.id,
      playerId: l.playerId,
      name: l.player.name,
      hasClub: (l.player.playerCts ?? []).length > 0,
    })),
  });
}
