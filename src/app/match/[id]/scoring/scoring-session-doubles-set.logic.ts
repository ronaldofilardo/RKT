import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';

type Match = NonNullable<ScoringPageState['match']>;

/**
 * Deriva quando o modal de formação de duplas deve aparecer automaticamente
 * no início de cada novo set (Set 2 em diante).
 */
export function deriveDoublesSetStartSelection(
  match: Match,
  derived: ScoringPageDerived,
  activeModal: ScoringPageState['activeModal'],
  isSetSummaryOpen: boolean,
  dismissedSets: Set<number>,
) {
  const isDoubles = match.matchType === 'DOUBLES' && Boolean(match.player1Partner && match.player2Partner);
  const scoreState = derived.effectiveScoreState;
  const sets = scoreState?.sets ?? [];
  const currentSetIndex = Math.max(0, sets.length - 1);
  const currentSet = sets[currentSetIndex];
  const completedGamesInSet = currentSet ? currentSet.player1 + currentSet.player2 : 0;

  const isSetStart = Boolean(
    isDoubles &&
    currentSetIndex > 0 &&
    completedGamesInSet === 0 &&
    scoreState?.currentGame &&
    scoreState.currentGame.player1 === 0 &&
    scoreState.currentGame.player2 === 0 &&
    !scoreState.currentGame.secondServe &&
    !derived.isFinished &&
    !isSetSummaryOpen &&
    activeModal === null &&
    !dismissedSets.has(currentSetIndex)
  );

  return {
    showArrangementModal: isSetStart,
    currentSetIndex,
  };
}
