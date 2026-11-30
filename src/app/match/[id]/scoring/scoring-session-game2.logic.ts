import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { getInitialGames } from '@/core/scoring/format-rules';
import type { TennisFormat } from '@/core/scoring/types';

type Match = NonNullable<ScoringPageState['match']>;

/**
 * Deriva quando o modal "Quem começa sacando o segundo game?" deve aparecer
 * (ao final do 1º game de cada set regular, exceto em sets jogados como Match Tie-Break).
 */
export function deriveGame2Selection(
  match: Match,
  derived: ScoringPageDerived,
  activeModal: ScoringPageState['activeModal'],
  dismissedSets: Set<number>,
) {
  const isDoubles = match.matchType === 'DOUBLES' && Boolean(match.player1Partner && match.player2Partner);
  const scoreState = derived.effectiveScoreState;
  const sets = scoreState?.sets ?? [];
  const currentSetIndex = Math.max(0, sets.length - 1);
  const currentSet = sets[currentSetIndex];
  const initialGames = getInitialGames(match.format as TennisFormat);
  const completedGamesInSet = currentSet ? (currentSet.player1 + currentSet.player2) - 2 * initialGames : 0;

  const isMtbSet =
    Boolean(derived.isSuperTiebreak) ||
    match.format === 'MATCH_TB_10' ||
    (match.format === 'BEST_OF_3_MATCH_TB' && currentSetIndex === 2) ||
    (String(match.format) === 'BEST_OF_5_MATCH_TB' && currentSetIndex === 4);

  const isGame2Start = Boolean(
    isDoubles &&
    !isMtbSet &&
    completedGamesInSet === 1 &&
    scoreState?.currentGame &&
    scoreState.currentGame.player1 === 0 &&
    scoreState.currentGame.player2 === 0 &&
    !scoreState.currentGame.secondServe &&
    !derived.isFinished &&
    activeModal === null,
  );

  const servingSide: 'player1' | 'player2' = scoreState?.server === 'player1' ? 'player1' : 'player2';
  const receivingSide: 'player1' | 'player2' = servingSide === 'player1' ? 'player2' : 'player1';

  return {
    showGame2Modal: isGame2Start && !dismissedSets.has(currentSetIndex),
    currentSetIndex,
    servingSide,
    receivingSide,
    teamName: servingSide === 'player1' ? 'Dupla 1' : 'Dupla 2',
    player1: servingSide === 'player1' ? match.player1 : match.player2,
    player2: servingSide === 'player1' ? match.player1Partner! : match.player2Partner!,
    receiverPlayer1: receivingSide === 'player1' ? match.player1 : match.player2,
    receiverPlayer2: receivingSide === 'player1' ? match.player1Partner! : match.player2Partner!,
    currentReceiverDeuceId: scoreState?.doubles?.receiveDeuce?.[receivingSide] ?? null,
  };
}
