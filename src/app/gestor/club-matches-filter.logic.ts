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

function normalizeText(value: string): string {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/** Filtra partidas pelo nome de qualquer atleta envolvido (sem acentos/case-sensitive). */
export function filterMatchesByAthleteName(
  matches: readonly ClubMatchItem[],
  query: string,
): ClubMatchItem[] {
  const term = normalizeText(query.trim());
  if (!term) return [...matches];
  return matches.filter((m) => {
    const names = [
      m.player1?.name, m.player2?.name,
      m.player1Partner?.name, m.player2Partner?.name,
      m.sourceMatch?.player1?.name, m.sourceMatch?.player2?.name,
      m.sourceMatch?.player1Partner?.name, m.sourceMatch?.player2Partner?.name,
    ];
    return names.some((n) => n && normalizeText(n).includes(term));
  });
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
