import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';
import { getGroupScheduledDate } from './club-matches-sort.logic';

import { canFinishClubMatchGroup } from './club-match-formatters';

function formatSideName(primary?: { name?: string | null }, partner?: { name?: string | null } | null, fallback = 'Jogador'): string {
  const base = primary?.name || fallback;
  return partner ? `${base} / ${partner.name}` : base;
}

export function resolveClubMatchFinishTarget(
  group: ClubMatchGroup,
  rootTarget: ClubMatchItem,
  currentUserId: string | undefined,
  isManager: boolean,
  isReadOnly: boolean,
  isClubOwned: boolean,
): ClubMatchItem | null {
  if (isReadOnly) return null;
  if (isClubOwned) {
    return canFinishClubMatchGroup(group, currentUserId, isManager, isReadOnly) ? rootTarget : null;
  }
  if (!currentUserId) return null;
  return group.matches.find(
    (item) => item.createdByUserId === currentUserId && (item.state === 'SCHEDULED' || item.state === 'IN_PROGRESS'),
  ) ?? null;
}

const PRIVATE_CIRCLE_SCOPES = new Set(['PRIVATE_PERSONAL', 'PRIVATE_CLUB', 'PRIVATE_COACH', 'PRIVATE_PLAYERS']);

function isPrivateOrCircleRow(scope?: string | null, visibility?: string | null): boolean {
  if (scope === 'PUBLIC' || visibility === 'PUBLIC') return false;
  if (visibility === 'PRIVATE' || visibility === 'CIRCLE') return true;
  return Boolean(scope && PRIVATE_CIRCLE_SCOPES.has(scope));
}

function buildMatchTitle(match: ClubMatchItem) {
  const isDoubles = match.matchType === 'DOUBLES' || Boolean(match.player1Partner || match.player2Partner);
  const p1Side = formatSideName(match.player1, match.player1Partner, 'Jogador 1');
  const p2Side = formatSideName(match.player2, match.player2Partner, 'Jogador 2');
  return {
    isDoubles,
    matchTitle: isDoubles ? `[Duplas] ${p1Side} × ${p2Side}` : `${p1Side} × ${p2Side}`,
  };
}

function resolveRootMatchInfo(group: ClubMatchGroup, match: ClubMatchItem, currentUserId?: string) {
  const coaches = group.template?.assignedCoaches ?? group.source?.assignedCoaches ?? [];
  const legacyCoach = group.template?.assignedCoach ?? group.source?.assignedCoach ?? match.assignedCoach;
  const hasDesignated = coaches.length > 0 || Boolean(legacyCoach);
  const rootTarget = group.template ?? match;
  const rootCreatorId = group.template?.createdByUserId ?? group.source?.createdByUserId ?? match.createdByUserId;
  const isCreator = currentUserId ? rootCreatorId === currentUserId : true;
  const scope = group.source?.eventScope ?? match.eventScope;
  const rootVisibility = group.template?.visibility ?? group.source?.visibility ?? match.visibility;
  const isClubOwned = typeof rootTarget.isClubOwned === 'boolean'
    ? rootTarget.isClubOwned
    : Boolean(rootTarget.ctId || isCreator);
  return { hasDesignated, rootTarget, isCreator, scope, rootVisibility, isClubOwned };
}

export function deriveClubMatchRowMeta(
  group: ClubMatchGroup,
  match: ClubMatchItem,
  currentUserId?: string,
  currentUserRole?: string,
  isReadOnly = false,
) {
  const scheduledDate = getGroupScheduledDate(group);
  const formattedDate = scheduledDate
    ? new Date(scheduledDate).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit' })
    : 'Sem data';

  const { isDoubles, matchTitle } = buildMatchTitle(match);
  const { hasDesignated, rootTarget, isCreator, scope, rootVisibility, isClubOwned } =
    resolveRootMatchInfo(group, match, currentUserId);
  const isManager = currentUserRole === 'GESTOR';
  const isPrivateOrCircle = isPrivateOrCircleRow(scope, rootVisibility);
  const finishTarget = resolveClubMatchFinishTarget(group, rootTarget, currentUserId, isManager, isReadOnly, isClubOwned);

  return { formattedDate, isDoubles, matchTitle, hasDesignated, rootTarget, isCreator, isManager, scope, isPrivateOrCircle, isClubOwned, finishTarget };
}
