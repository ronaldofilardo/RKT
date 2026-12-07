import type { SpectatorView } from '@/core/spectate';
import type { ScoreboardCardProps, ScoreboardSet } from '@/components/scoring/scoreboard-card.types';
import { abbreviateDoublesName } from '@/components/scoring/doubles-name-abbreviation.logic';
import { isSetCompleted } from '@/core/scoring/set-completed.logic';
import { deriveSetWinner } from '@/core/scoring/completed-sets.logic';
import type { TennisFormat } from '@/lib/matchConfig';

export function countWonSetsForSpectator(
  sets: ScoreboardSet[],
  format?: string,
): { player1: number; player2: number } {
  const won = { player1: 0, player2: 0 };
  const tennisFormat = format as TennisFormat | undefined;
  sets.forEach((s, idx) => {
    if (!isSetCompleted(s, tennisFormat, idx, won)) return;
    const w = deriveSetWinner({ player1: s.player1, player2: s.player2, tiebreakScore: s.tiebreakScore ?? null });
    if (w === 'player1') won.player1++;
    else if (w === 'player2') won.player2++;
  });
  return won;
}

function deriveWinner(sets: ScoreboardSet[], format?: string): 'player1' | 'player2' | null {
  const { player1, player2 } = countWonSetsForSpectator(sets, format);
  if (player1 === player2) return null;
  return player1 > player2 ? 'player1' : 'player2';
}

/**
 * Adapta a SpectatorView (lista-branca) às props do ScoreboardCard do /scoring,
 * para o acompanhamento exibir exatamente o mesmo padrão de placar.
 */
export function buildSpectatorScoreboardProps(view: SpectatorView): ScoreboardCardProps {
  const { match, score } = view;
  const [side1, side2] = match.sides;
  const isFinished = match.state === 'FINISHED';

  const sets: ScoreboardSet[] = (score.sets.length > 0 ? score.sets : [{ player1: 0, player2: 0, tiebreak: null }]).map((s) => ({
    player1: s.player1,
    player2: s.player2,
    isTiebreak: Boolean(s.tiebreak),
    tiebreakScore: s.tiebreak ?? null,
  }));

  const m1 = side1.members[0];
  const m1b = side1.members[1];
  const m2 = side2.members[0];
  const m2b = side2.members[1];

  return {
    player1: { id: m1?.id ?? 'side1', name: m1?.name ?? side1.label },
    player2: { id: m2?.id ?? 'side2', name: m2?.name ?? side2.label },
    player1Partner: m1b ? { id: m1b.id, name: m1b.name } : null,
    player2Partner: m2b ? { id: m2b.id, name: m2b.name } : null,
    displayNames: {
      player1: m1 ? abbreviateDoublesName(m1.name, m1b?.name) : side1.label,
      player2: m2 ? abbreviateDoublesName(m2.name, m2b?.name) : side2.label,
    },
    format: match.format,
    scoreState: {
      sets,
      isFinished,
      winner: isFinished ? deriveWinner(sets, match.format) : null,
      server: score.serverSide === 'side1' ? 'player1' : score.serverSide === 'side2' ? 'player2' : null,
    },
    gamePoints: isFinished
      ? null
      : { player1: score.currentGame.player1, player2: score.currentGame.player2, title: score.isTiebreak ? 'TB' : 'Pts' },
    className: 'w-full',
  };
}
