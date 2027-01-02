import { guardianLinkActive, type Actor, type ActorMembership } from '@/core/access';

export interface ActorRow {
  id: string;
  role?: string | null;
  isActive: boolean;
  canOperate: boolean;
  memberships: ActorMembership[];
  athleteProfile: { id: string; playerCts: { ctId: string }[] } | null;
  guardianLinks: {
    playerId?: string;
    confirmedAt?: Date | null;
    revokedAt?: Date | null;
    player?: { id: string; birthDate: Date | null } | null;
  }[];
  coachAthleteLinks: { playerId: string; player?: { playerCts?: { ctId: string; status: string }[] } | null }[];
  createdPlayers?: { id: string; guardianGate?: string | null; playerCts?: { ctId: string; status: string }[] }[];
}

function activeGuardianPlayerIds(row: ActorRow, now: Date): string[] {
  return (row.guardianLinks ?? [])
    .filter((l) => (
      l.player
        ? guardianLinkActive({ confirmedAt: l.confirmedAt ?? null, revokedAt: l.revokedAt ?? null }, l.player.birthDate, now)
        : Boolean(l.playerId) && !l.revokedAt
    ))
    .map((l) => l.player?.id ?? l.playerId ?? '')
    .filter(Boolean);
}

function filterMembershipsByContext(
  memberships: ActorMembership[],
  contextId?: string | null,
  activeArea?: string | null,
): ActorMembership[] {
  if (activeArea === 'ATLETA') return memberships.filter((m) => m.kind === 'PLATAFORMA');
  if (activeArea === 'TREINADOR_AVULSO' || contextId === 'PARTICULAR') {
    return memberships.filter((m) => m.kind === 'PLATAFORMA' || (m.kind === 'TREINADOR' && m.ctId === null));
  }
  if (activeArea === 'TREINADOR_CLUBE' && contextId) {
    return memberships.filter((m) => m.kind === 'PLATAFORMA' || (m.kind === 'TREINADOR' && m.ctId === contextId));
  }
  if (activeArea === 'GESTOR' && contextId) {
    return memberships.filter((m) => m.kind === 'PLATAFORMA' || (m.kind === 'GESTOR' && m.ctId === contextId));
  }
  if (!contextId) return memberships;
  return memberships.filter((m) => m.kind === 'PLATAFORMA' || m.ctId === contextId);
}

export function filterFollowedPlayers(
  row: ActorRow,
  contextId?: string | null,
  activeArea?: string | null,
  now: Date = new Date(),
): string[] {
  if (activeArea === 'ATLETA') return [];
  if (activeArea === 'RESPONSAVEL' || contextId === 'RESPONSAVEL') {
    return Array.from(new Set(activeGuardianPlayerIds(row, now)));
  }
  const combined = [
    ...(row.coachAthleteLinks ?? []),
    ...(row.createdPlayers ?? []).map((p) => ({ playerId: p.id, player: { playerCts: p.playerCts } })),
  ];
  if (!contextId && activeArea !== 'TREINADOR_AVULSO') {
    return Array.from(new Set(combined.map((l) => l.playerId).filter(Boolean)));
  }
  if (activeArea === 'TREINADOR_AVULSO' || contextId === 'PARTICULAR') {
    const coachCtIds = new Set(row.memberships.filter((m) => m.status === 'ACTIVE' && m.ctId).map((m) => m.ctId as string));
    const outside = combined.filter((l) => !l.player?.playerCts?.some((pc) => pc.status === 'ACTIVE' && coachCtIds.has(pc.ctId)));
    return Array.from(new Set(outside.map((l) => l.playerId).filter(Boolean)));
  }
  const inCt = combined.filter((l) => l.player?.playerCts?.some((pc) => pc.status === 'ACTIVE' && pc.ctId === contextId));
  return Array.from(new Set(inCt.map((l) => l.playerId).filter(Boolean)));
}

export function buildActor(row: ActorRow, now: Date, contextId?: string | null, activeArea?: string | null): Actor {
  const base = [...row.memberships];
  if (row.role === 'ADMIN' && !base.some((m) => m.kind === 'PLATAFORMA' && m.preset === 'ADMIN')) {
    base.push({ kind: 'PLATAFORMA', preset: 'ADMIN', ctId: null, status: 'ACTIVE' });
  }
  const filtered = filterMembershipsByContext(base, contextId, activeArea);
  const familyAdultPlayerIds = Array.from(
    new Set((row.createdPlayers ?? []).filter((p) => String(p.guardianGate) === 'FAMILY_ADULT').map((p) => p.id)),
  );
  return {
    userId: row.id,
    isActive: row.isActive,
    canOperate: row.canOperate,
    memberships: filtered.map((m) => ({ kind: m.kind, preset: m.preset ?? null, ctId: m.ctId ?? null, status: m.status })),
    athletePlayerId: row.athleteProfile?.id ?? null,
    athleteCtIds: (row.athleteProfile?.playerCts ?? []).map((pc) => pc.ctId),
    guardianOfPlayerIds: activeGuardianPlayerIds(row, now),
    familyAdultPlayerIds,
    followedPlayerIds: filterFollowedPlayers(row, contextId, activeArea, now),
    ...(contextId ? { activeContextId: contextId } : {}),
    ...(activeArea ? { activeArea } : {}),
  };
}
