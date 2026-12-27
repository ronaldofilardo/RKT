import { isMinor } from '@/core/access/age';
import { canSelfAnonymize, isAdminOrSuporteActor } from '@/core/access/personal-data-guard.logic';
import { isClubOnlyPersonalData } from '@/core/access/club-only-personal-data.logic';
import { resolveAccountClosureState } from '@/domain/account-closure-grace-rules';

export interface ClosurePreflightDbUser {
  role: string;
  isActive: boolean;
  deletionRequestedAt: Date | null;
  deletionScheduledFor: Date | null;
  memberships: Array<{
    id: string;
    kind: string;
    preset: string | null;
    ctId: string | null;
    status: string;
    ct: { name: string; status: string } | null;
  }>;
  athleteProfile: {
    id: string;
    birthDate: Date | null;
    playerCts: Array<{ ctId: string; status: string; ct: { name: string } }>;
  } | null;
  guardianLinks: Array<{
    id: string;
    playerId: string;
    player: { id: string; name: string; playerCts: Array<{ ctId: string }> };
  }>;
  coachAthleteLinks: Array<{ player: { playerCts: Array<{ ctId: string; status: string }> } }>;
  createdPlayers: Array<{ playerCts: Array<{ ctId: string; status: string }> }>;
  subscriptions: Array<{ id: string; status: string; planTier: string }>;
}

export function buildClosurePreflightPayload(dbUser: ClosurePreflightDbUser, hasInProgressMatch: boolean) {
  const memberships = dbUser.memberships ?? [];
  const decision = canSelfAnonymize({
    isAdminOrSuporte: isAdminOrSuporteActor({ memberships }, dbUser.role),
    isMinorAthlete: Boolean(dbUser.athleteProfile && isMinor(dbUser.athleteProfile.birthDate ?? null, new Date())),
    isClubOnly: isClubOnlyPersonalData(dbUser),
    hasActiveGestorCt: memberships.some((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE' && m.ct?.status === 'ACTIVE'),
    hasActiveGuardianLink: (dbUser.guardianLinks ?? []).length > 0,
  });

  const coachLinks = memberships
    .filter((m) => m.kind === 'TREINADOR' && m.ctId && m.ct)
    .map((m) => ({
      targetType: 'COACH' as const,
      ctId: m.ctId as string,
      ctName: m.ct?.name ?? 'Academia',
      membershipId: m.id,
    }));
  const athleteLinks = (dbUser.athleteProfile?.playerCts ?? []).map((pc) => ({
    targetType: 'ATHLETE' as const,
    ctId: pc.ctId,
    ctName: pc.ct.name,
    playerId: dbUser.athleteProfile?.id,
  }));

  return {
    closureState: resolveAccountClosureState(dbUser),
    deletionRequestedAt: dbUser.deletionRequestedAt?.toISOString() ?? null,
    deletionScheduledFor: dbUser.deletionScheduledFor?.toISOString() ?? null,
    canRequest: decision.allowed,
    blockReason: decision.allowed ? null : decision.reason,
    blockMessage: decision.allowed ? null : decision.message,
    hasActiveSubscription: (dbUser.subscriptions ?? []).length > 0,
    hasInProgressMatch,
    clubLinks: [...athleteLinks, ...coachLinks],
    dependents: (dbUser.guardianLinks ?? []).map((l) => ({
      linkId: l.id,
      playerId: l.playerId,
      name: l.player.name,
      hasClub: (l.player.playerCts ?? []).length > 0,
    })),
  };
}
