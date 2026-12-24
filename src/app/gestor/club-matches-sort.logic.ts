import type { ClubMatchItem } from './types';
import type { ClubMatchGroup } from './group-club-matches.logic';

export type SortDirection = 'asc' | 'desc';
export type SortField = 'createdAt' | 'scheduledAt';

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

export function getGroupCreatedDate(group: ClubMatchGroup): string | null {
  if (group.template?.createdAt) return group.template.createdAt;
  let latest: string | null = null;
  for (const m of group.matches) {
    if (!m.createdAt) continue;
    if (!latest || new Date(m.createdAt).getTime() > new Date(latest).getTime()) {
      latest = m.createdAt;
    }
  }
  return latest;
}

/** Ordena grupos por `createdAt` ou `scheduledAt`. Sem data vai para o final. */
export function sortGroups(
  groups: ClubMatchGroup[],
  field: SortField,
  direction: SortDirection,
): ClubMatchGroup[] {
  const getter = field === 'createdAt' ? getGroupCreatedDate : getGroupScheduledDate;
  return [...groups].sort((a, b) => {
    const rawA = getter(a);
    const rawB = getter(b);
    if (!rawA && !rawB) return 0;
    if (!rawA) return 1;
    if (!rawB) return -1;
    const dateA = new Date(rawA).getTime();
    const dateB = new Date(rawB).getTime();
    return direction === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

export function sortGroupsByDate(groups: ClubMatchGroup[], direction: SortDirection): ClubMatchGroup[] {
  return sortGroups(groups, 'scheduledAt', direction);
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
