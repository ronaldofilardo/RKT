import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';
import { getInitialGames } from '@/core/scoring/format-rules';
import type { TennisFormat } from '@/core/scoring/types';

type Match = NonNullable<ScoringPageState['match']>;

/**
 * "Formação Inicial de Duplas" abre ao iniciar cada novo set (a partir do 2º,
 * inclusive Match Tie-Break decisivo), quando o set acabou de ser iniciado — ou seja:
 *   - há pelo menos 2 sets (o anterior completado + o atual recém-criado)
 *   - o set atual ainda não tem nenhum game nem ponto jogado
 *   - nenhum outro modal está aberto
 *   - este set ainda não foi dispensado pelo usuário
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

  // Set atual recém-iniciado: nenhum game concluído E nenhum ponto no game/tie-break atual
  const currentGame = scoreState.currentGame;
  const hasTiebreakPoints =
    (currentSet?.tiebreakScore?.player1 ?? 0) > 0 ||
    (currentSet?.tiebreakScore?.player2 ?? 0) > 0;
  const hasPointsInCurrentGame =
    currentGame.player1 > 0 ||
    currentGame.player2 > 0 ||
    currentGame.secondServe ||
    hasTiebreakPoints;
  const isNewSetStart = isLegacyUnpushed
    ? !hasPointsInCurrentGame
    : completedGamesInSet === 0 && !hasPointsInCurrentGame;

  const shouldShow =
    isNewSetStart &&
    activeModal === null &&
    !isSetSummaryOpen &&
    !derived.isFinished;

  return {
    showArrangementModal: shouldShow && !dismissedSets.has(currentSetIndex),
    currentSetIndex,
  };
}
