import type { TennisFormat } from "./match-config-types";

const DECISIVE_3RD_MT_FORMATS = new Set<TennisFormat>([
  'BEST_OF_3_MATCH_TB',
  'SHORT_SET_2V2_NO_AD',
  'BEST_OF_3_NO_AD',
]);

const DECISIVE_5TH_MT_FORMATS = new Set<TennisFormat>([
  'BEST_OF_5',
  'BEST_OF_5_MATCH_TB',
]);

export function isMatchTiebreakActive(
  format: TennisFormat,
  currentSetNum: number,
  p1Sets: number,
  p2Sets: number,
): boolean {
  if (format === 'MATCH_TB_10') return true;
  if (DECISIVE_5TH_MT_FORMATS.has(format) && currentSetNum === 5) {
    return p1Sets === 2 && p2Sets === 2;
  }
  if (DECISIVE_3RD_MT_FORMATS.has(format) && currentSetNum === 3) {
    return p1Sets === 1 && p2Sets === 1;
  }
  return false;
}

function isBo5DeciderTiebreak(
  setsWon: { player1: number; player2: number },
  currentSetGames?: { player1: number; player2: number },
): boolean {
  if (setsWon.player1 !== 2 || setsWon.player2 !== 2) return false;
  return currentSetGames?.player1 === 6 && currentSetGames?.player2 === 6;
}

/**
 * Função canônica para determinar se um set é Match Tiebreak.
 * Unifica a lógica espalhada por scoringHelpers.ts, score-normalizer.ts,
 * useSessionManager.utils.ts e matchConfig.ts.
 */
export function isMatchTiebreakSetIndex(
  setIndex: number,
  setsWon: { player1: number; player2: number },
  format: TennisFormat,
  currentSetGames?: { player1: number; player2: number },
): boolean {
  const setNum = setIndex + 1;
  if (format === 'MATCH_TB_10') return setNum === 1;
  if (format === 'BEST_OF_5_MATCH_TB' && setNum === 5) {
    return setsWon.player1 === 2 && setsWon.player2 === 2;
  }
  if (format === 'BEST_OF_5' && setNum === 5) {
    return isBo5DeciderTiebreak(setsWon, currentSetGames);
  }
  if (DECISIVE_3RD_MT_FORMATS.has(format) && setNum === 3) {
    return setsWon.player1 === 1 && setsWon.player2 === 1;
  }
  return false;
}

export function isMatchTiebreakFormatType(format: TennisFormat): boolean {
  return format === 'MATCH_TB_10' ||
         DECISIVE_5TH_MT_FORMATS.has(format) ||
         DECISIVE_3RD_MT_FORMATS.has(format);
}
