import { TENNIS_FORMATS } from '@/app/match/new/matchConstants';
import { normalizeScoreState } from '@/core/scoring/score-normalizer';
import type { TennisFormat } from '@/core/scoring/types';
import type { SetCellScore } from '@/components/dashboard/match-card.types';
import { isMatchTiebreakFormat, isSetIndexMatchTiebreak } from '@/components/dashboard/match-card-tiebreak.logic';

/**
 * Retorna o rótulo amigável do formato de jogo conforme exibido no droplist de nova partida.
 */
export function getMatchFormatDisplayLabel(format: string): string {
  const option = TENNIS_FORMATS.find((f) => f.value === format);
  return option ? option.label : format;
}

/**
 * Abreviação compacta do formato para a coluna "Formato" da listagem.
 * O rótulo completo permanece disponível via `title` (tooltip).
 */
const FORMAT_SHORT_LABELS: Record<string, string> = {
  BEST_OF_3: 'M3',
  BEST_OF_3_MATCH_TB: 'M3 + MT',
  BEST_OF_5: 'M5',
  BEST_OF_3_NO_AD: 'M3 No-Ad',
  SHORT_SET_2V2_NO_AD: 'M3 2/2 No-Ad + MT',
  SINGLE_SET: '1 Set',
  SINGLE_SET_NO_AD: '1 Set No-Ad',
  PRO_SET_8: 'Pro 8',
  MATCH_TB_10: 'MT 10',
};

export function getMatchFormatShortLabel(format: string): string {
  return FORMAT_SHORT_LABELS[format] ?? getMatchFormatDisplayLabel(format);
}

function isUnplayedSet(set: SetCellScore): boolean {
  if (set.player1 !== 0 || set.player2 !== 0) return false;
  if (!set.tiebreakScore) return true;
  return set.tiebreakScore.player1 === 0 && set.tiebreakScore.player2 === 0;
}

function trimTrailingUnplayedSets(sets: SetCellScore[]): SetCellScore[] {
  let end = sets.length;
  while (end > 0 && isUnplayedSet(sets[end - 1])) {
    end--;
  }
  return sets.slice(0, end);
}

/**
 * Formata o placar resumido de uma partida para exibição na listagem.
 * Exemplo: "6/4 3/6 6/2", "7/6(4) 6/3", "6/4 4/6 10/8" ou "—".
 */
export function formatClubMatchScore(
  rawScoreState: unknown,
  format?: string,
  _state?: string,
): string {
  const normalized = normalizeScoreState(rawScoreState, format as TennisFormat);
  if (!normalized || !normalized.sets || normalized.sets.length === 0) {
    return '—';
  }

  const playedSets = trimTrailingUnplayedSets(normalized.sets);
  if (playedSets.length === 0) {
    return '—';
  }

  const setScores = playedSets.map((set: SetCellScore, index: number) => {
    const isMt =
      (format && isMatchTiebreakFormat(format) && isSetIndexMatchTiebreak(playedSets, index, format as TennisFormat)) ||
      (set.player1 <= 1 && set.player2 <= 1 && !!set.tiebreakScore);

    // Match Tiebreak exibe os pontos do tiebreak diretamente (ex: 10/8)
    if (isMt && set.tiebreakScore) {
      return `${set.tiebreakScore.player1}/${set.tiebreakScore.player2}`;
    }

    // Set tiebreak finalizado (ex: 7/6(4))
    if (set.isTiebreak && set.tiebreakScore) {
      const isFinishedSet = Math.max(set.player1, set.player2) >= 7;
      if (isFinishedSet) {
        const loserPoints = Math.min(set.tiebreakScore.player1, set.tiebreakScore.player2);
        return `${set.player1}/${set.player2}(${loserPoints})`;
      }
      return `${set.player1}/${set.player2}(${set.tiebreakScore.player1}-${set.tiebreakScore.player2})`;
    }

    return `${set.player1}/${set.player2}`;
  });

  return setScores.join(' ');
}
