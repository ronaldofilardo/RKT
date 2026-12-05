import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { getInitialGames } from '@/core/scoring/format-rules';
import type { TennisFormat } from '@/core/scoring/types';

type Match = NonNullable<ScoringPageState['match']>;

/**
 * S5 fix: a função estava como stub (sempre retornava showArrangementModal: false).
 *
 * "Formação Inicial de Duplas" abre ao iniciar cada novo set regular (a partir do 2º),
 * quando o set acabou de ser empilhado no array — ou seja:
 *   - há pelo menos 2 sets no array (o anterior completado + o atual recém-criado)
 *   - o set atual ainda não tem nenhum game jogado (completedGamesInSet === 0)
 *   - não é um Match Tie-Break
 *   - nenhum outro modal está aberto
 *   - este set ainda não foi dismissed pelo usuário
 *
 * O setup inicial (1º set) já é tratado pelo modal de setup da partida — não duplicar aqui.
 */
export function deriveDoublesSetStartSelection(
  match: Match,
  derived: ScoringPageDerived,
  activeModal: ScoringPageState['activeModal'],
  isSetSummaryOpen: boolean,
  dismissedSets: Set<number>,
) {
  const scoreState = derived.effectiveScoreState;
  const sets = scoreState?.sets ?? [];
  const setsDecided = (scoreState?.setsWon?.player1 ?? 0) + (scoreState?.setsWon?.player2 ?? 0);
  const isLegacyUnpushed = sets.length > 0 && setsDecided >= sets.length;
  const currentSetIndex = isLegacyUnpushed ? setsDecided : Math.max(0, sets.length - 1);
  const currentSet = isLegacyUnpushed ? undefined : sets[currentSetIndex];

  const isDoubles = match.matchType === 'DOUBLES' && Boolean(match.player1Partner && match.player2Partner);

  if (!isDoubles || !scoreState || derived.isFinished) {
    return { showArrangementModal: false, currentSetIndex };
  }

  // Só abre a partir do 2º set (índice 1+). O 1º set é coberto pelo modal de setup.
  if (currentSetIndex === 0) {
    return { showArrangementModal: false, currentSetIndex };
  }

  const initialGames = getInitialGames(match.format as TennisFormat);
  const completedGamesInSet = currentSet
    ? currentSet.player1 + currentSet.player2 - 2 * initialGames
    : 0;

  // Set atual recém-iniciado: nenhum game concluído E nenhum ponto no game atual
  const currentGame = scoreState.currentGame;
  const hasPointsInCurrentGame =
    currentGame.player1 > 0 || currentGame.player2 > 0 || currentGame.secondServe;
  const isNewSetStart = isLegacyUnpushed
    ? !hasPointsInCurrentGame
    : completedGamesInSet === 0 && !hasPointsInCurrentGame;

  // Não abre durante Modal Tie-Break ou Super Tie-Break
  const isMtbSet =
    Boolean(derived.isSuperTiebreak) ||
    match.format === 'MATCH_TB_10' ||
    (match.format === 'BEST_OF_3_MATCH_TB' && currentSetIndex === 2) ||
    (String(match.format) === 'BEST_OF_5_MATCH_TB' && currentSetIndex === 4);

  const shouldShow =
    isNewSetStart &&
    !isMtbSet &&
    activeModal === null &&
    !isSetSummaryOpen &&
    !derived.isFinished;

  return {
    showArrangementModal: shouldShow && !dismissedSets.has(currentSetIndex),
    currentSetIndex,
  };
}
