import { BASE_RULES, type MatchFormatRules, type TennisFormat } from "./match-config-types";

const NO_AD_BASE = { ...BASE_RULES, useAdvantage: false, useNoAd: true };

export const FORMAT_DEFINITIONS: Record<
  TennisFormat,
  Omit<MatchFormatRules, "format" | "isMatchTiebreakFormat">
> = {
  BEST_OF_3: { ...BASE_RULES, setsToWin: 2 },
  BEST_OF_3_MATCH_TB: { ...BASE_RULES, setsToWin: 2 },
  BEST_OF_5: { ...BASE_RULES, setsToWin: 3, decidingSetTiebreakPoints: 10 },
  BEST_OF_5_MATCH_TB: { ...BASE_RULES, setsToWin: 3, decidingSetTiebreakPoints: 10 },
  SHORT_SET_2V2_NO_AD: { ...NO_AD_BASE, setsToWin: 2 },
  BEST_OF_3_NO_AD: { ...NO_AD_BASE, setsToWin: 2 },
  SINGLE_SET: { ...BASE_RULES, setsToWin: 1 },
  SINGLE_SET_NO_AD: { ...NO_AD_BASE, setsToWin: 1 },
  PRO_SET_8: { ...BASE_RULES, setsToWin: 1, gamesPerSet: 8, tiebreakAt: 9 },
  MATCH_TB_10: { ...BASE_RULES, setsToWin: 1, gamesPerSet: 0, useAdvantage: false, useTiebreak: false, tiebreakAt: 0, tiebreakPoints: 10 },
};
