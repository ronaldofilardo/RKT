import type { ClubMatchItem } from './types';

export interface ClubAnnotatorOption {
  id: string;
  name: string;
}

/** Lista os anotadores distintos que criaram anotações do clube, em ordem alfabética. */
export function listAnnotators(matches: readonly ClubMatchItem[]): ClubAnnotatorOption[] {
  const seen = new Map<string, string>();
  for (const match of matches) {
    if (match.isTemplate || match.isPublicTemplate || !match.createdByUserId) continue;
    seen.set(match.createdByUserId, match.createdByUser?.name ?? 'Anotador');
  }
  return [...seen.entries()]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Mantém cartazes apenas no filtro vazio (ou em Minhas partidas do autor) e anotações pelo filtro ativo. */
export function filterByAnnotator(
  matches: readonly ClubMatchItem[],
  annotatorUserId: string | null,
  onlyDesignated = false,
  onlyMine = false,
  currentUserId?: string,
): ClubMatchItem[] {
  return matches.filter((match) => {
    if (onlyMine && currentUserId && match.createdByUserId !== currentUserId) return false;
    if (match.isTemplate || match.isPublicTemplate) return !annotatorUserId && !onlyDesignated;
    if (annotatorUserId && match.createdByUserId !== annotatorUserId) return false;
    if (onlyDesignated && !match.isDesignatedAnnotator && !match.isOfficialClubAnnotation) return false;
    return true;
  });
}
