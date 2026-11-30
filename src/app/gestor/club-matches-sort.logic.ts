import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';

export type SortDirection = 'asc' | 'desc';

function getMatchDate(match: ClubMatchItem): string | null {
  return match.scheduledAt ?? null;
}

export function getGroupScheduledDate(group: ClubMatchGroup): string | null {
  return (
    group.template?.scheduledAt ??
    group.source?.scheduledAt ??
    group.matches.find((m) => m.scheduledAt)?.scheduledAt ??
    null
  );
}

/** Ordena os grupos/partidas por data de realização (`scheduledAt`). Sem data vai para o final. */
export function sortGroupsByDate(groups: ClubMatchGroup[], direction: SortDirection): ClubMatchGroup[] {
  return [...groups].sort((a, b) => {
    const rawA = getGroupScheduledDate(a);
    const rawB = getGroupScheduledDate(b);
    if (!rawA && !rawB) return 0;
    if (!rawA) return 1;
    if (!rawB) return -1;
    const dateA = new Date(rawA).getTime();
    const dateB = new Date(rawB).getTime();
    return direction === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

/** Ordena as anotações por data agendada, ascendente ou descendente. */
export function sortMatches(matches: ClubMatchItem[], direction: SortDirection): ClubMatchItem[] {
  return [...matches].sort((a, b) => {
    const rawA = getMatchDate(a);
    const rawB = getMatchDate(b);
    if (!rawA && !rawB) return 0;
    if (!rawA) return 1;
    if (!rawB) return -1;
    const dateA = new Date(rawA).getTime();
    const dateB = new Date(rawB).getTime();
    return direction === 'asc' ? dateA - dateB : dateB - dateA;
  });
}
