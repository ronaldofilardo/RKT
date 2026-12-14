'use client';

import { useEffect, useRef } from 'react';
import { usePointAnnotationFlow } from '@/components/scoring/usePointAnnotationFlow';
import { resolveRallyTipo, resolveRallySituacao } from './scoring-annotation-flow.types';
import { useScoringAnnotationCallbacks } from './use-scoring-annotation-callbacks';
import type { ScoringPageDerived, ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';
import { isMatchEndingPoint } from './scoring-point-checks.logic';

import type { ServeMatchPointPending } from './use-serve-match-point-confirm';

export interface ScoringAnnotationFlowOptions {
  onServeAction?: (
    action: 'ace' | 'out' | 'net',
    courtZone?: import('@/core/scoring/rally.types').CourtZone
  ) => void;
  dfDetailsEnabled?: boolean;
  requestServeConfirm?: (next: ServeMatchPointPending) => boolean;
}

export function useScoringAnnotationFlow(
  state: ScoringPageState,
  handlers: ScoringPageEffects,
  derived: ScoringPageDerived,
  options?: ScoringAnnotationFlowOptions,
) {
  const annotation = usePointAnnotationFlow('player1');
  const { flow, backToHowEnded, reset, setCourtZone } = annotation;

  const isServerMissing = !state.match?.initialServerId || state.match?.state === 'SCHEDULED';
  const isDoubles = state.match?.matchType === 'DOUBLES';
  const disabled = Boolean(derived.isFinished || derived.isProcessingPoint || isServerMissing);
  const isActive = !derived.isFinished;
  const serveStep = state.serveErrorState?.serveStep === 'second' ? 'second' : 'first';
  const hasFirstServeError = Boolean(state.serveErrorState?.firstServeError);

  const lastFirstFaultRef = useRef(hasFirstServeError);
  useEffect(() => {
    if (hasFirstServeError !== lastFirstFaultRef.current) {
      lastFirstFaultRef.current = hasFirstServeError;
      setCourtZone(null);
    }
  }, [hasFirstServeError, setCourtZone]);

  const pointCount = state.pointsHistory?.length ?? 0;
  const lastPointCountRef = useRef(pointCount);
  useEffect(() => {
    if (pointCount !== lastPointCountRef.current) {
      lastPointCountRef.current = pointCount;
      reset('player1');
    }
  }, [pointCount, reset]);

  const isMatchPointNow = derived.isMatchPoint && derived.effectiveScoreState && state.match?.format
    ? isMatchEndingPoint(derived.effectiveScoreState, 'player1', state.match.format) ||
      isMatchEndingPoint(derived.effectiveScoreState, 'player2', state.match.format)
    : false;

  const callbacks = useScoringAnnotationCallbacks(
    state,
    handlers,
    annotation,
    disabled,
    serveStep,
    options?.onServeAction,
    derived.effectiveScoreState?.server,
    isMatchPointNow,
    derived.effectiveScoreState,
    state.match?.format,
    options?.requestServeConfirm,
  );

  return {
    flow,
    pointCount,
    isDoubles,
    isActive,
    hasFirstServeError,
    serveStep: state.serveErrorState?.serveStep ?? 'none',
    disabled,
    tipo: resolveRallyTipo(flow.howEnded),
    situacao: resolveRallySituacao(flow.whereWinner),
    isHowEnded: isActive && annotation.isHowEnded,
    isAceDetails: isActive && annotation.isAceDetails,
    isServeFault: isActive && annotation.isServeFault,
    isWhereWinner: isActive && annotation.isWhereWinner,
    isSelectWinner: isActive && annotation.isSelectWinner,
    isDetails: isActive && annotation.isDetails,
    setCourtZone: annotation.setCourtZone,
    backToHowEnded,
    ...callbacks,
  };
}

export type ScoringAnnotationFlow = ReturnType<typeof useScoringAnnotationFlow>;
