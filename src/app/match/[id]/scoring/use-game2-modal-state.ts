'use client';

import { useEffect, useRef, useState } from 'react';
import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { deriveGame2Selection } from './scoring-session-game2.logic';

type Match = NonNullable<ScoringPageState['match']>;

/**
 * S5 fix — "voltar" desfaz o 1º game: reabrir Game2ServerSelectionModal.
 *
 * dismissedGame2Sets é preenchido quando o usuário confirma ou fecha o modal.
 * Se um undoLastPoint desfizer o game que disparou o modal (completedGamesInSet
 * volta de 1 para 0 e depois de volta para 1), o dismiss ainda está gravado e o
 * modal não reaparece.
 *
 * Solução: rastrear o número de games concluídos no set atual. Quando ele
 * DIMINUI (undo), retirar o currentSetIndex do dismiss para que o modal abra
 * novamente quando completedGamesInSet chegar a 1 de novo.
 */
export function useGame2ModalState(
  match: Match,
  derived: ScoringPageDerived,
  activeModal: ScoringPageState['activeModal'],
) {
  const [dismissedGame2Sets, setDismissedGame2Sets] = useState<Set<number>>(
    () => new Set(),
  );
  const g2 = deriveGame2Selection(match, derived, activeModal, dismissedGame2Sets);

  const sets = derived.effectiveScoreState?.sets ?? [];
  const currentSet = sets[g2.currentSetIndex];
  const completedGamesInSet = currentSet
    ? currentSet.player1 + currentSet.player2
    : 0;
  const prevSetIndexRef = useRef(g2.currentSetIndex);
  const prevCompletedGamesRef = useRef(completedGamesInSet);

  useEffect(() => {
    const prevSet = prevSetIndexRef.current;
    const prevGames = prevCompletedGamesRef.current;

    if (g2.currentSetIndex < prevSet) {
      // Undo cruzando fronteira de set: limpar dismiss dos sets desfeitos
      setDismissedGame2Sets((prev) => {
        const next = new Set<number>();
        prev.forEach((setIdx) => {
          if (setIdx <= g2.currentSetIndex) next.add(setIdx);
        });
        return next;
      });
    } else if (g2.currentSetIndex === prevSet && completedGamesInSet < prevGames) {
      // Undo dentro do mesmo set: remover dismiss do set atual para que o modal possa reabrir
      setDismissedGame2Sets((prev) => {
        const next = new Set(prev);
        next.delete(g2.currentSetIndex);
        return next;
      });
    }

    prevSetIndexRef.current = g2.currentSetIndex;
    prevCompletedGamesRef.current = completedGamesInSet;
  }, [completedGamesInSet, g2.currentSetIndex]);

  const dismissGame2 = () =>
    setDismissedGame2Sets((prev) => new Set(prev).add(g2.currentSetIndex));

  return { g2, dismissGame2 };
}
