"use client";

import type { ScoringState, TennisFormat } from "@/core/scoring/types";
import { validateMatchTiebreakComplete } from "./use-session-manager.logic";
import { buildNewScoringState } from "./useSessionManager.state-builder";
import type { ExecuteEditScoreOptions } from "./useSessionManager.edit-score.types";
import { mergeSuspendedSessionRules } from "./edit-score-suspended.logic";
import { persistFinishedMatch, persistOngoingMatch } from "./edit-score-persist.logic";
import { checkEditScorePreconditions } from "./edit-score-preconditions.logic";
import { applyEditScoreStateAndCleanup } from "./edit-score-apply.logic";

export type { ExecuteEditScoreOptions } from "./useSessionManager.edit-score.types";
export { mergeSuspendedSessionRules } from "./edit-score-suspended.logic";
export { persistFinishedMatch, persistOngoingMatch } from "./edit-score-persist.logic";

export type EditScoreResult = { ok: true } | { ok: false; reason: string };

async function persistEditedState(newState: ScoringState, options: ExecuteEditScoreOptions) {
  const winnerPlayerId = newState.isFinished && newState.winner
    ? (newState.winner === "player1" ? options.match?.player1.id : options.match?.player2.id)
    : undefined;
  if (newState.isFinished && newState.winner && winnerPlayerId && options.matchId) {
    return persistFinishedMatch(newState, options, winnerPlayerId);
  }
  return persistOngoingMatch(newState, options);
}

export async function executeScoreEdit(options: ExecuteEditScoreOptions): Promise<EditScoreResult> {
  const { setResults, server, ctx, match, suspendedSession, toast } = options;
  const preCheck = await checkEditScorePreconditions(options);
  if (!preCheck.proceed) return { ok: false, reason: preCheck.reason };
  if (ctx.isProcessingRef) ctx.isProcessingRef.current = true;

  try {
    const tbValidation = validateMatchTiebreakComplete(setResults, match?.format || '');
    if (!tbValidation.valid) {
      toast({ type: 'error', message: tbValidation.error ?? 'Validação de tiebreak falhou' });
      return { ok: false, reason: tbValidation.error ?? 'VALIDATION_ERROR' };
    }
    const engineState = ctx.engineRef?.current?.getState();
    const newState = buildNewScoringState({
      setResults, server, format: (match?.format as TennisFormat) || "BEST_OF_3",
      partialSet: setResults.find((set) => set.isPartial),
      doubles: engineState?.doubles, startedAt: engineState?.startedAt ?? null,
    });
    if (suspendedSession) mergeSuspendedSessionRules(newState, suspendedSession, match?.format);

    const persistRes = await persistEditedState(newState, options);
    if (!persistRes.success) return { ok: false, reason: persistRes.reason ?? 'PERSIST_FAILED' };

    await applyEditScoreStateAndCleanup(newState, options);
    if (newState.isFinished) void ctx.fetchMatch?.(false)?.catch(() => {});
    return { ok: true };
  } finally {
    if (ctx.isProcessingRef) ctx.isProcessingRef.current = false;
  }
}
