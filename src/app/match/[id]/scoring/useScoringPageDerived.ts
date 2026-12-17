"use client";

import type { ScoringPageState } from "./useScoringPageState";
import type { ScoringPageHandlers } from "./useScoringPageEffects";
import {
  derivePointBadges,
  deriveTiebreakState,
} from "./scoring-page-derived-flags.logic";
import {
  deriveEditScoreCurrentSets,
  deriveEditScoreCompletedSets,
} from "./scoring-page-derived-edit-score.logic";
import { resolveDisplayState } from "./scoring-page-display.logic";
import { resolveActivePlayers } from "./scoring-page-active-players.logic";
import { isNoAdDecidingPoint } from "@/core/scoring/doubles";
import { canChangeServerInMatch } from "@/core/scoring/singles-server-guard.logic";
import type { TennisFormat } from "@/core/scoring/types";
import type { ScoringPageDerived } from "./useScoringPageDerived.types";

export type { ScoringPageDerived } from "./useScoringPageDerived.types";

function resolveIsSetupNeeded(
  state: ScoringPageState,
  effectiveScoreState: ScoringPageDerived["effectiveScoreState"],
): boolean {
  const { match, activeModal, setupLoading, engineRef } = state;
  if (activeModal === "setup" || setupLoading) return true;
  if (!match?.initialServerId || match?.state === "SCHEDULED") return true;
  return !engineRef?.current && !effectiveScoreState;
}

export function useScoringPageDerived(
  state: ScoringPageState,
  handlers: ScoringPageHandlers,
): ScoringPageDerived {
  const { match, activeModal, timelinePoints } = state;

  const effectiveScoreState = resolveDisplayState({
    activeModal,
    scoreState: state.scoreState,
    pendingEditScore: state.session.pendingEditScore,
    suspendedSession: state.suspendedSession,
    match,
  });

  const p1IsServing = effectiveScoreState?.server === "player1";
  const p2IsServing = effectiveScoreState?.server === "player2";
  const { isMatchPoint, isSetPoint, isBreakPoint } = derivePointBadges(effectiveScoreState, match?.format);
  const { isTiebreak, isSuperTiebreak } = deriveTiebreakState(effectiveScoreState, match?.format);

  const isFinished = effectiveScoreState?.isFinished ?? false;
  const winner = effectiveScoreState?.winner ?? null;

  const canUndo =
    (state.engineRef.current ? state.engineRef.current.getHistoryLength() > 0 : false) ||
    state.serveErrorState?.serveStep === 'second';
  const isSetupNeeded = resolveIsSetupNeeded(state, effectiveScoreState);
  const isProcessingPoint = handlers.isProcessing === true;

  const editScoreCurrentSets = deriveEditScoreCurrentSets(effectiveScoreState, match?.format);
  const editScoreCompletedSets = deriveEditScoreCompletedSets(effectiveScoreState, match?.format);

  const serverEffectWinnerName = match && effectiveScoreState
    ? (effectiveScoreState.server === "player1" ? match.player2.name : match.player1.name)
    : "";

  const isDecidingPoint = Boolean(
    effectiveScoreState && match?.format &&
    isNoAdDecidingPoint(effectiveScoreState, match.format as TennisFormat)
  );

  const { activeServerId, activeReceiverId } = resolveActivePlayers(effectiveScoreState, match, state.decidingPointReceiverOverride);

  const canChangeServer = canChangeServerInMatch({
    matchType: match?.matchType,
    scoreState: effectiveScoreState,
    pointsHistoryCount: (timelinePoints?.length ?? 0) || (state.pointsHistory?.length ?? 0),
    isSinglesServerLocked: state.isSinglesServerLocked,
    format: match?.format as TennisFormat | undefined,
  });

  return {
    effectiveScoreState,
    p1IsServing,
    p2IsServing,
    activeServerId,
    activeReceiverId,
    isMatchPoint,
    isSetPoint,
    isBreakPoint,
    isDecidingPoint,
    isTiebreak,
    isSuperTiebreak,
    isFinished,
    winner,
    canUndo,
    canChangeServer,
    isSetupNeeded,
    isProcessingPoint,
    gamePointToDisplay: state.gamePointToDisplay,
    timelinePoints,
    editScoreCurrentSets,
    editScoreCompletedSets,
    serverEffectWinnerName,
  };
}
