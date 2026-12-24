import { formatClubMatchScore } from '@/app/gestor/club-matches.logic';

export interface DerivedMatchRow {
  id: string;
  sourceMatchId: string | null;
  state: string;
  format: string;
  scoreState: unknown;
}

export interface TargetMatchRow {
  id: string;
  state: string;
  ctId: string | null;
  isTemplate: boolean;
  isPublicTemplate: boolean;
  createdByUserId: string | null;
  format: string;
  scoreState: unknown;
  player1Partner?: { name: string } | null;
  player2Partner?: { name: string } | null;
}

export interface DerivedAnnotationSummary {
  derivedMatchId: string;
  derivedState: string;
  derivedScoreSummary?: string;
}

/** Constrói resumo seguro da partida derivada (ou partida legada própria do anotador). */
export function buildDerivedSummary(
  matchRow: TargetMatchRow | undefined,
  activeDerived: DerivedMatchRow | undefined,
  userId: string,
): DerivedAnnotationSummary | null {
  if (activeDerived) {
    const score = formatClubMatchScore(activeDerived.scoreState, activeDerived.format, activeDerived.state);
    return {
      derivedMatchId: activeDerived.id,
      derivedState: activeDerived.state,
      ...(score && score !== '—' ? { derivedScoreSummary: score } : {}),
    };
  }
  const isLegacyOwn =
    matchRow && !matchRow.isTemplate && !matchRow.isPublicTemplate && matchRow.createdByUserId === userId;
  if (!isLegacyOwn) return null;

  const score = formatClubMatchScore(matchRow.scoreState, matchRow.format, matchRow.state);
  return {
    derivedMatchId: matchRow.id,
    derivedState: matchRow.state,
    ...(score && score !== '—' ? { derivedScoreSummary: score } : {}),
  };
}
