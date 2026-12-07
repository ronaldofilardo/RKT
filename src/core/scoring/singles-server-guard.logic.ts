import type { ScoringState, TennisFormat } from "./types";
import { getInitialGames } from "./format-rules";

export interface CanChangeServerParams {
  matchType?: string | null;
  scoreState?: ScoringState | null;
  pointsHistoryCount?: number;
  isSinglesServerLocked?: boolean;
  format?: TennisFormat;
}

/**
 * Valida se a troca manual de sacador é permitida na partida atual:
 * - Em duplas: sempre permitida (regras da ITF e rotação de duplas).
 * - Em simples: permitida exclusivamente antes do início da pontuação
 *   (partida sem nenhum ponto marcado, 0-0 em games e sets, sem faltas pendentes)
 *   e desde que não tenha sido previamente travada.
 */
function hasCurrentGameActivity(game?: ScoringState['currentGame']): boolean {
  if (!game) return false;
  return (game.player1 || 0) > 0 || (game.player2 || 0) > 0 || Boolean(game.advantage) || Boolean(game.secondServe);
}

function hasSetOrTiebreakProgress(sets: ScoringState['sets'], format?: TennisFormat): boolean {
  const initGames = format ? getInitialGames(format) : 0;
  const hasGames = sets.some((s) => (s.player1 || 0) > initGames || (s.player2 || 0) > initGames);
  if (hasGames) return true;
  return sets.some((s) => s.tiebreakScore && ((s.tiebreakScore.player1 || 0) > 0 || (s.tiebreakScore.player2 || 0) > 0));
}

export function canChangeServerInMatch(params: CanChangeServerParams): boolean {
  const { matchType, scoreState, pointsHistoryCount = 0, isSinglesServerLocked = false, format } = params;
  if (matchType === "DOUBLES") return true;
  if (isSinglesServerLocked || Boolean((scoreState as unknown as { singlesServerLocked?: boolean })?.singlesServerLocked)) {
    return false;
  }
  if (pointsHistoryCount > 0) return false;
  if (!scoreState) return true;
  if (scoreState.isFinished) return false;
  if (hasCurrentGameActivity(scoreState.currentGame)) return false;
  return !hasSetOrTiebreakProgress(scoreState.sets ?? [], format);
}

