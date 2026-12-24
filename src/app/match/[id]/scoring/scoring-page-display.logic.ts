import type { ScoringState, TennisFormat } from "@/core/scoring/types";
import type { ScoringPageState } from "./useScoringPageState";
import { resolveDisplayScore } from "./resolveDisplayScore";
import { getInitialGames } from "@/core/scoring/format-rules";
import { resolveInitialServerSide, resolveServerSideFromId } from "@/lib/resolveInitialServerSide";

interface ResolveDisplayStateOptions {
  activeModal: string | null;
  scoreState: ScoringState | null;
  pendingEditScore: ScoringPageState["session"]["pendingEditScore"];
  suspendedSession: ScoringPageState["suspendedSession"];
  match: ScoringPageState["match"];
}

function isVirginScoreState(state: ScoringState): boolean {
  const totalGames = (state.sets ?? []).reduce((acc, s) => acc + (s.player1 || 0) + (s.player2 || 0), 0);
  const cg = state.currentGame;
  const hasGamePoints = Boolean(cg && ((cg.player1 || 0) > 0 || (cg.player2 || 0) > 0 || cg.advantage || cg.secondServe));
  const hasTbPoints = (state.sets ?? []).some((s) => s.tiebreakScore && ((s.tiebreakScore.player1 || 0) > 0 || (s.tiebreakScore.player2 || 0) > 0));
  return totalGames === 0 && !hasGamePoints && !hasTbPoints;
}

function normalizeDisplayServer(state: ScoringState, match: NonNullable<ScoringPageState["match"]>): "player1" | "player2" {
  if (isVirginScoreState(state) && match.initialServerId) {
    return resolveInitialServerSide(match) === "player2" ? "player2" : "player1";
  }
  const sideFromId = resolveServerSideFromId(state.server, match);
  if (sideFromId) return sideFromId === "player2" ? "player2" : "player1";
  if (state.server === "player1" || state.server === "player2") return state.server;
  return resolveInitialServerSide(match) === "player2" ? "player2" : "player1";
}

export function resolveDisplayState({
  activeModal, scoreState, pendingEditScore, suspendedSession, match,
}: ResolveDisplayStateOptions): ScoringState | null {
  let effective = resolveDisplayScore(activeModal, scoreState, pendingEditScore, suspendedSession);
  if (!effective) return null;

  if (effective.sets.length === 0 && match?.format) {
    const initGames = getInitialGames(match.format as TennisFormat);
    effective = { ...effective, sets: [{ player1: initGames, player2: initGames, isTiebreak: false, tiebreakScore: null }] };
  }
  if (!match) return effective;

  const serverSide = normalizeDisplayServer(effective, match);
  return effective.server === serverSide ? effective : { ...effective, server: serverSide };
}
