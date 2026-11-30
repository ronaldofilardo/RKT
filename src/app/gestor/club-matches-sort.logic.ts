import type { ClubMatchItem } from './types';

export type SortDirection = 'asc' | 'desc';

function getMatchDate(match: ClubMatchItem): string {
  return match.scheduledAt ?? match.createdAt;
}

/** Ordena as partidas por data agendada (ou de criação), ascendente ou descendente. */
export function sortMatches(matches: ClubMatchItem[], direction: SortDirection): ClubMatchItem[] {
  return [...matches].sort((a, b) => {
    const dateA = new Date(getMatchDate(a)).getTime();
    const dateB = new Date(getMatchDate(b)).getTime();
    return direction === 'asc' ? dateA - dateB : dateB - dateA;
  });
}
