import type { ScoringPageState } from './use-scoring-page-chrome';

/** Resolve o nome real do sacador/recebedor ativo (incluindo parceiros em duplas). */
export function resolveActivePlayerName(
  match: NonNullable<ScoringPageState['match']>,
  activePlayerId: string | null | undefined,
  fallback: string,
): string {
  if (!activePlayerId) return fallback;
  const roster = [match.player1, match.player1Partner, match.player2, match.player2Partner];
  return roster.find((player) => player?.id === activePlayerId)?.name ?? fallback;
}
