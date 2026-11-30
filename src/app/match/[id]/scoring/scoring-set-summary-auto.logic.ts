'use client';

import { useEffect } from 'react';

export interface SetSummaryModalState {
  isOpen: boolean;
  setNumber: number;
}

type ChromeState = {
  activeModal?: string | null;
  isLoading: boolean;
};

/**
 * Mantém a inibição do modal de Análise do Set durante o fluxo de edição de placar.
 * A abertura ao final do set foi desativada (acesso somente manual pelo botão Análise do Set).
 */
export function useSetSummaryAutoOpen(
  state: ChromeState,
  _completedSetsCount: number,
  setSetSummaryModalState: React.Dispatch<React.SetStateAction<SetSummaryModalState>>,
  isOpen: boolean,
): void {
  useEffect(() => {
    const isEditScoreFlow =
      state.activeModal === 'edit-score' ||
      (typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('modal') === 'edit-score');

    if (isEditScoreFlow && isOpen) {
      setSetSummaryModalState((prev) => ({ ...prev, isOpen: false }));
    }
  }, [state.activeModal, isOpen, setSetSummaryModalState]);
}
