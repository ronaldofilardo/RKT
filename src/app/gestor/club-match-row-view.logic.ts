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

  const isDoubles = match.matchType === 'DOUBLES' || Boolean(match.player1Partner || match.player2Partner);
  const p1Side = formatSideName(match.player1, match.player1Partner, 'Jogador 1');
  const p2Side = formatSideName(match.player2, match.player2Partner, 'Jogador 2');
  const matchTitle = isDoubles ? `[Duplas] ${p1Side} × ${p2Side}` : `${p1Side} × ${p2Side}`;

  const coaches = group.template?.assignedCoaches ?? group.source?.assignedCoaches ?? [];
  const hasDesignated = coaches.length > 0 || Boolean(group.template?.assignedCoach ?? group.source?.assignedCoach ?? match.assignedCoach);
  const rootTarget = group.template ?? match;
  const isCreator = currentUserId ? rootTarget.createdByUserId === currentUserId : true;
  const isManager = currentUserRole === 'GESTOR';
  const scope = group.source?.eventScope ?? match.eventScope;
  const isClubOwned = typeof rootTarget.isClubOwned === 'boolean'
    ? rootTarget.isClubOwned
    : Boolean(rootTarget.ctId || isCreator);
  const finishTarget = resolveClubMatchFinishTarget(group, rootTarget, currentUserId, isManager, isReadOnly, isClubOwned);

  return { formattedDate, isDoubles, matchTitle, hasDesignated, rootTarget, isCreator, isManager, scope, isClubOwned, finishTarget };
}
