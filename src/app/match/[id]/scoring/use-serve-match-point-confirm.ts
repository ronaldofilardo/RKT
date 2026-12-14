'use client';

import { useCallback, useState } from 'react';
import { isMatchEndingPoint } from './scoring-point-checks.logic';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { ScoringPageDerived, ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';

export type ServeMatchPointPending =
  | { kind: 'ace'; mode: 'direct'; courtZone?: CourtZone }
  | { kind: 'ace'; mode: 'details'; effect?: string; direction?: string; courtZone?: CourtZone }
  | { kind: 'double-fault'; mode: 'direct'; errorType: 'out' | 'net'; courtZone?: CourtZone }
  | { kind: 'double-fault'; mode: 'details'; effect?: string; direction?: string; courtZone?: CourtZone };

interface UseServeMatchPointConfirmParams {
  match: ScoringPageState['match'];
  effectiveScoreState: ScoringPageDerived['effectiveScoreState'];
  serveStep: 'first' | 'second';
  handlers: Pick<
    ScoringPageEffects,
    | 'recordAceDirectly'
    | 'confirmServerEffect'
    | 'recordDirectServeError'
    | 'confirmServeError'
    | 'dismissServeErrorDetails'
  >;
}

/** Intercepta Ace e Dupla Falta em Match Point para exigir confirmação antes de encerrar. */
export function useServeMatchPointConfirm({
  match,
  effectiveScoreState,
  serveStep,
  handlers,
}: UseServeMatchPointConfirmParams) {
  const [pending, setPending] = useState<ServeMatchPointPending | null>(null);

  const isEnding = useCallback(
    (kind: 'ace' | 'double-fault'): boolean => {
      if (!effectiveScoreState || !match?.format) return false;
      const server = effectiveScoreState.server;
      const expectedWinner = kind === 'ace' ? server : server === 'player1' ? 'player2' : 'player1';
      return isMatchEndingPoint(effectiveScoreState, expectedWinner, match.format);
    },
    [effectiveScoreState, match?.format],
  );

  const requestConfirm = useCallback(
    (next: ServeMatchPointPending): boolean => {
      if (next.kind === 'double-fault' && serveStep !== 'second') return false;
      if (!isEnding(next.kind)) return false;
      setPending(next);
      return true;
    },
    [isEnding, serveStep],
  );

  const cancelPending = useCallback(() => {
    if (pending?.kind === 'double-fault' && pending.mode === 'details') {
      handlers.dismissServeErrorDetails();
    }
    setPending(null);
  }, [handlers, pending]);

  const confirmPending = useCallback(() => {
    if (!pending) return;
    const current = pending;
    setPending(null);
    if (current.kind === 'ace') {
      if (current.mode === 'direct') handlers.recordAceDirectly(current.courtZone);
      else handlers.confirmServerEffect(current.effect, current.direction, current.courtZone);
      return;
    }
    if (current.mode === 'direct') handlers.recordDirectServeError(current.errorType, 'second', current.courtZone);
    else handlers.confirmServeError(current.effect, current.direction, current.courtZone);
  }, [handlers, pending]);

  const winnerSide =
    pending && effectiveScoreState
      ? pending.kind === 'ace'
        ? effectiveScoreState.server
        : effectiveScoreState.server === 'player1'
          ? 'player2'
          : 'player1'
      : null;

  const winnerName =
    winnerSide && match ? (winnerSide === 'player1' ? match.player1.name : match.player2.name) : null;

  return {
    serveMatchPointModal: {
      isOpen: Boolean(pending && winnerName),
      winnerName: winnerName ?? '',
      onCancel: cancelPending,
      onConfirm: confirmPending,
    },
    requestConfirm,
  };
}
