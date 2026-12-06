'use client';

import { useEffect, useRef, useState } from 'react';
import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { deriveDoublesSetStartSelection } from './scoring-session-doubles-set.logic';

type Match = NonNullable<ScoringPageState['match']>;

/**
 * Gerencia abertura e dispensa do DoublesArrangementModal entre sets,
 * limpando o histórico de dispensa em undo entre sets e reabrindo após Editar Placar.
 */
export function useDoublesArrangementModalState(
  match: Match,
  derived: ScoringPageDerived,
  activeModal: ScoringPageState['activeModal'],
  isSetSummaryOpen: boolean,
  editScoreNonce: number,
) {
  const [isArrangementOpen, setIsArrangementOpen] = useState(false);
  const [dismissedArrangementSets, setDismissedArrangementSets] = useState<Set<number>>(
    () => new Set(),
  );

  const isDoubles = Boolean(
    match.matchType === 'DOUBLES' && match.player1Partner && match.player2Partner,
  );

  const { showArrangementModal, currentSetIndex } = deriveDoublesSetStartSelection(
    match,
    derived,
    activeModal,
    isSetSummaryOpen,
    dismissedArrangementSets,
  );

  const prevSetIndexRef = useRef(currentSetIndex);
  useEffect(() => {
    if (currentSetIndex < prevSetIndexRef.current) {
      setDismissedArrangementSets((prev) => {
        const next = new Set<number>();
        prev.forEach((setIdx) => {
          if (setIdx <= currentSetIndex) next.add(setIdx);
        });
        return next;
      });
    }
    prevSetIndexRef.current = currentSetIndex;
  }, [currentSetIndex]);

  const prevEditScoreNonceRef = useRef(editScoreNonce);
  useEffect(() => {
    if (editScoreNonce > prevEditScoreNonceRef.current) {
      prevEditScoreNonceRef.current = editScoreNonce;
      if (isDoubles && !derived.isFinished) {
        setDismissedArrangementSets((prev) => {
          const next = new Set(prev);
          next.delete(currentSetIndex);
          return next;
        });
        setIsArrangementOpen(true);
      }
    }
  }, [editScoreNonce, derived.isFinished, isDoubles, currentSetIndex]);

  const closeArrangement = () => {
    setIsArrangementOpen(false);
    setDismissedArrangementSets((prev) => new Set(prev).add(currentSetIndex));
  };

  return {
    isDoubles,
    isModalOpen: isDoubles && (isArrangementOpen || showArrangementModal),
    currentSetIndex,
    openArrangement: () => setIsArrangementOpen(true),
    closeArrangement,
  };
}
