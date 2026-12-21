import { isMinor } from './age';

export type PersonalDataReadOnlyReason = 'MINOR' | 'CLUB_ONLY' | null;

type CtLink = { ctId?: string | null; status?: string };
type PlayerWithCts = { playerCts?: ReadonlyArray<CtLink> | null } | null;

export interface PersonalDataScopeRow {
  role?: string | null;
  memberships?: ReadonlyArray<{ kind?: string; preset?: string | null; ctId?: string | null; status?: string }> | null;
  athleteProfile?: { birthDate?: Date | null; playerCts?: ReadonlyArray<CtLink> | null } | null;
  guardianLinks?: ReadonlyArray<{ id?: string; playerId?: string }> | null;
  coachAthleteLinks?: ReadonlyArray<{ player?: PlayerWithCts }> | null;
  createdPlayers?: ReadonlyArray<{ playerCts?: ReadonlyArray<CtLink> | null }> | null;
}

const isActive = (status?: string) => !status || status === 'ACTIVE';

function hasIndependentCoachPlayer(
  row: PersonalDataScopeRow,
  coachCtIds: Set<string>,
): boolean {
  const candidates: ReadonlyArray<{ playerCts?: ReadonlyArray<CtLink> | null }> = [
    ...(row.coachAthleteLinks ?? []).map((l) => ({ playerCts: l.player?.playerCts })),
    ...(row.createdPlayers ?? []),
  ];
  return candidates.some((p) => {
    const activeCts = (p.playerCts ?? []).filter((pc) => isActive(pc.status) && pc.ctId);
    return activeCts.every((pc) => !coachCtIds.has(pc.ctId as string));
  });
}

export function isClubOnlyPersonalData(row: PersonalDataScopeRow): boolean {
  const activeMemberships = (row.memberships ?? []).filter((m) => isActive(m.status));
  const isPlatform = row.role === 'ADMIN' || activeMemberships.some(
    (m) => m.kind === 'PLATAFORMA' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
  );
  if (isPlatform) return false;
  if (activeMemberships.some((m) => m.kind === 'GESTOR')) return false;
  if ((row.guardianLinks ?? []).length > 0) return false;
  if (activeMemberships.some((m) => m.kind === 'TREINADOR' && !m.ctId)) return false;

  const coachCtIds = new Set(
    activeMemberships.filter((m) => m.kind === 'TREINADOR' && m.ctId).map((m) => m.ctId as string),
  );
  const athleteCtIds = (row.athleteProfile?.playerCts ?? [])
    .filter((pc) => isActive(pc.status) && pc.ctId)
    .map((pc) => pc.ctId as string);

  if (row.athleteProfile && athleteCtIds.length === 0) return false;
  if (coachCtIds.size > 0 && hasIndependentCoachPlayer(row, coachCtIds)) return false;
  return coachCtIds.size > 0 || athleteCtIds.length > 0;
}

export function resolvePersonalDataReadOnlyReason(
  row: PersonalDataScopeRow,
  now: Date = new Date(),
): PersonalDataReadOnlyReason {
  if (row.athleteProfile && isMinor(row.athleteProfile.birthDate ?? null, now)) return 'MINOR';
  if (isClubOnlyPersonalData(row)) return 'CLUB_ONLY';
  return null;
}
