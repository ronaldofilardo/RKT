import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { getInitialGames } from '@/core/scoring/format-rules';
import type { TennisFormat } from '@/core/scoring/types';

type Match = NonNullable<ScoringPageState['match']>;

function isMatchTiebreakSet(format: string, isSuperTiebreak: boolean, currentSetIndex: number): boolean {
  if (isSuperTiebreak || format === 'MATCH_TB_10') return true;
  if (format === 'BEST_OF_3_MATCH_TB' && currentSetIndex === 2) return true;
  return format === 'BEST_OF_5_MATCH_TB' && currentSetIndex === 4;
}

function isFreshGame2(currentGame: { player1: number; player2: number; secondServe?: boolean } | undefined, completedGamesInSet: number): boolean {
  if (!currentGame || completedGamesInSet !== 1) return false;
  return currentGame.player1 === 0 && currentGame.player2 === 0 && !currentGame.secondServe;
}

function pickSidePair(match: Match, side: 'player1' | 'player2') {
  return side === 'player1'
    ? { p1: match.player1, p2: match.player1Partner! }
    : { p1: match.player2, p2: match.player2Partner! };
}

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
  const isMtbSet = isMatchTiebreakSet(String(match.format), Boolean(derived.isSuperTiebreak), currentSetIndex);

  const isGame2Start = isDoubles && !isMtbSet && !derived.isFinished && activeModal === null
    && isFreshGame2(scoreState?.currentGame, completedGamesInSet);
  const servingSide: 'player1' | 'player2' = scoreState?.server === 'player1' ? 'player1' : 'player2';
  const receivingSide: 'player1' | 'player2' = servingSide === 'player1' ? 'player2' : 'player1';
  const servers = pickSidePair(match, servingSide);
  const receivers = pickSidePair(match, receivingSide);

  return {
    showGame2Modal: isGame2Start && !dismissedSets.has(currentSetIndex),
    currentSetIndex,
    servingSide,
    receivingSide,
    teamName: servingSide === 'player1' ? 'Dupla 1' : 'Dupla 2',
    player1: servers.p1,
    player2: servers.p2,
    receiverPlayer1: receivers.p1,
    receiverPlayer2: receivers.p2,
    currentReceiverDeuceId: scoreState?.doubles?.receiveDeuce?.[receivingSide] ?? null,
  };
}
