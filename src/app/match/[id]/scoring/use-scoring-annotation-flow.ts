'use client';

import { useEffect, useRef } from 'react';
import { usePointAnnotationFlow } from '@/components/scoring/usePointAnnotationFlow';
import { resolveRallyTipo, resolveRallySituacao } from './scoring-annotation-flow.types';
import { useScoringAnnotationCallbacks } from './use-scoring-annotation-callbacks';
import type { ScoringPageDerived, ScoringPageEffects, ScoringPageState } from './use-scoring-page-chrome';
import type { ServeMatchPointPending } from './use-serve-match-point-confirm';
import { deriveAnnotationStepFlags, isMatchPointActive } from './scoring-annotation-flow.logic';

import type { ServePiqueMeta } from '@/components/scoring/serve-inline.types';

export interface ScoringAnnotationFlowOptions {
  onServeAction?: (
    action: 'ace' | 'out' | 'net',
    courtZone?: import('@/core/scoring/rally.types').CourtZone,
    meta?: ServePiqueMeta,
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
  const { flow, backToHowEnded, reset } = annotation;

  const isDoubles = state.match?.matchType === 'DOUBLES';
  const disabled = Boolean(derived.isFinished || derived.isProcessingPoint || derived.isSetupNeeded);
  const isActive = !derived.isFinished;
  const serveStep = state.serveErrorState?.serveStep === 'second' ? 'second' : 'first';
  const hasFirstServeError = Boolean(state.serveErrorState?.firstServeError);

  const lastFirstFaultRef = useRef(hasFirstServeError);
  useEffect(() => {
    if (hasFirstServeError !== lastFirstFaultRef.current) {
      lastFirstFaultRef.current = hasFirstServeError;
      reset('player1');
    }
  }, [hasFirstServeError, reset]);

  const prevActiveModalRef = useRef(state.activeModal);
  useEffect(() => {
    if (prevActiveModalRef.current === 'point-details' && state.activeModal !== 'point-details') reset('player1');
    prevActiveModalRef.current = state.activeModal;
  }, [state.activeModal, reset]);

  const lastScoreStateRef = useRef(state.scoreState);
  useEffect(() => {
    if (state.scoreState !== lastScoreStateRef.current) {
      lastScoreStateRef.current = state.scoreState;
      if (state.activeModal !== 'point-details') reset('player1');
    }
  }, [state.scoreState, state.activeModal, reset]);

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
    scoreState: state.scoreState,
    isDoubles,
    isDecidingPoint: Boolean(derived.isDecidingPoint),
    isActive,
    hasFirstServeError,
    serveStep: state.serveErrorState?.serveStep ?? 'none',
    disabled,
    isProcessing: Boolean(derived.isProcessingPoint),
    tipo: resolveRallyTipo(flow.howEnded),
    situacao: resolveRallySituacao(flow.whereWinner),
    ...deriveAnnotationStepFlags(isActive, annotation, state.activeModal),
    setCourtZone: annotation.setCourtZone,
    setErrorOutcome: annotation.setErrorOutcome,
    backToHowEnded,
    ...callbacks,
  };
}

export type ScoringAnnotationFlow = ReturnType<typeof useScoringAnnotationFlow>;
