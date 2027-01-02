'use client';

import { useCallback, useState } from 'react';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { RallyErrorOutcome } from '@/core/scoring/court-allowed-zone.types';

export type HowPointEnded = 'ACE' | 'SERVE_FAULT' | 'WINNER' | 'ERRO_FORCADO' | 'ERRO_NAO_FORCADO';
export type WhereWinner = 'devolvendo' | 'sacando' | 'fundo' | 'voleio' | 'passando';

export type AnnotationStep =
  | 'how-ended'
  | 'ace-details'
  | 'serve-fault'
  | 'where-winner'
  | 'select-winner'
  | 'details';

export interface PointAnnotationFlowState {
  step: AnnotationStep;
  howEnded: HowPointEnded | null;
  whereWinner: WhereWinner | null;
  winner: 'player1' | 'player2';
  /** Último pique marcado no ponto (toggle "Pique" no footer) — zera no reset. */
  courtZone: CourtZone | null;
  /** Desfecho do erro (OUT/NET) escolhido no modal de quique — pré-seleciona subtipo2. */
  errorOutcome: RallyErrorOutcome | null;
}

const initialState = (winner: 'player1' | 'player2'): PointAnnotationFlowState => ({
  step: 'how-ended',
  howEnded: null,
  whereWinner: null,
  winner,
  courtZone: null,
  errorOutcome: null,
});

export function usePointAnnotationFlow(defaultWinner: 'player1' | 'player2') {
  const [flow, setFlow] = useState<PointAnnotationFlowState>(() => initialState(defaultWinner));

  const setStep = useCallback((step: AnnotationStep) => {
    setFlow((prev) => ({ ...prev, step }));
  }, []);

  const setHowEnded = useCallback((howEnded: HowPointEnded | null) => {
    setFlow((prev) => ({ ...prev, howEnded }));
  }, []);

  const setWhereWinner = useCallback((whereWinner: WhereWinner) => {
    setFlow((prev) => ({ ...prev, whereWinner }));
  }, []);

  const setWinner = useCallback((winner: 'player1' | 'player2') => {
    setFlow((prev) => ({ ...prev, winner }));
  }, []);

  const setCourtZone = useCallback((courtZone: CourtZone | null) => {
    setFlow((prev) => ({ ...prev, courtZone }));
  }, []);

  const setErrorOutcome = useCallback((errorOutcome: RallyErrorOutcome | null) => {
    setFlow((prev) => ({ ...prev, errorOutcome }));
  }, []);

  const backToHowEnded = useCallback(() => {
    setFlow((prev) => initialState(prev.winner));
  }, []);

  const reset = useCallback((winner: 'player1' | 'player2') => {
    setFlow(initialState(winner));
  }, []);

  return {
    flow,
    setStep,
    setHowEnded,
    setWhereWinner,
    setWinner,
    setCourtZone,
    setErrorOutcome,
    backToHowEnded,
    reset,
    isHowEnded: flow.step === 'how-ended',
    isAceDetails: flow.step === 'ace-details',
    isServeFault: flow.step === 'serve-fault',
    isWhereWinner: flow.step === 'where-winner',
    isSelectWinner: flow.step === 'select-winner',
    isDetails: flow.step === 'details',
  };
}
