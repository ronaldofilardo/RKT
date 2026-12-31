import type { Actor } from '@/core/access';

function isPlatformStaffUser(role: string, memberships: Actor['memberships']): boolean {
  return role === 'ADMIN' || memberships.some(
    (m) => m.kind === 'PLATAFORMA' && m.status === 'ACTIVE' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
  );
}

function isClubCoachMember(memberships: Actor['memberships'], activeClubId: string | null): boolean {
  if (!activeClubId) return false;
  return memberships.some(
    (m) => (m.kind === 'TREINADOR' || m.kind === 'GESTOR') && m.status === 'ACTIVE' && m.ctId === activeClubId,
  );
}

function isCoachOnlyUser(role: string, memberships: Actor['memberships']): boolean {
  if (role === 'ADMIN') return false;
  const hasCoach = memberships.some((m) => m.kind === 'TREINADOR' && m.status === 'ACTIVE');
  const hasGestor = memberships.some((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE');
  return hasCoach && !hasGestor;
}

export function resolvePlayersListScope(params: {
  user: { id: string; role: string; contextId?: string | null; activeArea?: string | null };
  actor: Actor;
  requestedUserId?: string;
  familyPlayerIds?: readonly string[];
}) {
  const { user, actor, requestedUserId, familyPlayerIds } = params;
  const scopedUserId = isPlatformStaffUser(user.role, actor.memberships) ? requestedUserId : user.id;
  const isGuardianCtx = user.activeArea === 'RESPONSAVEL' || user.contextId === 'RESPONSAVEL';
  if (isGuardianCtx) {
    const ids = familyPlayerIds && familyPlayerIds.length > 0 ? familyPlayerIds : actor.guardianOfPlayerIds;
    return { scopedUserId, activeClubId: null, isClubCoach: false, followedIds: ids };
  }
  if (user.activeArea === 'ATLETA' && familyPlayerIds && familyPlayerIds.length > 0) {
    return { scopedUserId, activeClubId: null, isClubCoach: false, followedIds: familyPlayerIds };
  }
  const isParticularCtx = user.contextId === 'PARTICULAR' || user.activeArea === 'TREINADOR_AVULSO';
  const activeClubId = !isParticularCtx && user.contextId && user.activeArea !== 'ATLETA' ? user.contextId : null;
  const isClubCoach = isClubCoachMember(actor.memberships, activeClubId);
  const isCoachContext =
    user.activeArea !== 'ATLETA' &&
    user.activeArea !== 'ANOTADOR' &&
    Boolean(user.activeArea || user.contextId);
  const includeFollowed = !isClubCoach && isCoachContext && (scopedUserId === user.id || isCoachOnlyUser(user.role, actor.memberships));

  return {
    scopedUserId,
    activeClubId,
    isClubCoach,
    followedIds: includeFollowed ? actor.followedPlayerIds : undefined,
  };
}
