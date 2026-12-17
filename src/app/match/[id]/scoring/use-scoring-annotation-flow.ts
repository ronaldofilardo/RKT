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

function isMatchPointActive(derived: ScoringPageDerived, format?: string | null): boolean {
  if (!derived.isMatchPoint || !derived.effectiveScoreState || !format) return false;
  return (
    isMatchEndingPoint(derived.effectiveScoreState, 'player1', format) ||
    isMatchEndingPoint(derived.effectiveScoreState, 'player2', format)
  );
}

function deriveAnnotationStepFlags(
  isActive: boolean,
  annotation: ReturnType<typeof usePointAnnotationFlow>,
) {
  return {
    isHowEnded: isActive && annotation.isHowEnded,
    isAceDetails: isActive && annotation.isAceDetails,
    isServeFault: isActive && annotation.isServeFault,
    isWhereWinner: isActive && annotation.isWhereWinner,
    isSelectWinner: isActive && annotation.isSelectWinner,
    isDetails: isActive && annotation.isDetails,
  };
}

export function useScoringAnnotationFlow(
  state: ScoringPageState,
  handlers: ScoringPageEffects,
  derived: ScoringPageDerived,
  options?: ScoringAnnotationFlowOptions,
) {
  const annotation = usePointAnnotationFlow('player1');
  const { flow, backToHowEnded, reset, setCourtZone } = annotation;

  const isDoubles = state.match?.matchType === 'DOUBLES';
  const disabled = Boolean(derived.isFinished || derived.isProcessingPoint || derived.isSetupNeeded);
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

  const isMatchPointNow = isMatchPointActive(derived, state.match?.format);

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
    ...deriveAnnotationStepFlags(isActive, annotation),
    setCourtZone: annotation.setCourtZone,
    backToHowEnded,
    ...callbacks,
  };
}

export type ScoringAnnotationFlow = ReturnType<typeof useScoringAnnotationFlow>;
