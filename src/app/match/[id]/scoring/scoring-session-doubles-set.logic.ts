import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';

type Match = NonNullable<ScoringPageState['match']>;

/**
 * A "Formação Inicial de Duplas" ocorre somente ao iniciar a partida (modal de setup).
 * Ao final do 1º game de cada set regular abre somente "Quem começa sacando o segundo game?".
 */
export function deriveDoublesSetStartSelection(
  _match: Match,
  derived: ScoringPageDerived,
  _activeModal: ScoringPageState['activeModal'],
  _isSetSummaryOpen: boolean,
  _dismissedSets: Set<number>,
) {
  const sets = derived.effectiveScoreState?.sets ?? [];
  const currentSetIndex = Math.max(0, sets.length - 1);

  return {
    showArrangementModal: false,
    currentSetIndex,
  };
}
