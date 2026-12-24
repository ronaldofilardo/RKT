import type { MatchFormatRules, TennisFormat } from "./match-config-types";
import { BASE_RULES } from "./match-config-types";
import { FORMAT_DEFINITIONS } from "./match-config-formats.data";
import { isMatchTiebreakFormatType } from "./match-config-tiebreak.logic";

export type { TennisFormat, MatchFormatRules } from "./match-config-types";
export { isMatchTiebreakActive, isMatchTiebreakSetIndex } from "./match-config-tiebreak.logic";

export function getMatchFormatRules(format: TennisFormat): MatchFormatRules {
  const definition = FORMAT_DEFINITIONS[format];
  if (!definition) throw new Error(`Formato de partida não suportado: ${format}`);
  return { format, ...BASE_RULES, ...definition, isMatchTiebreakFormat: isMatchTiebreakFormatType(format) };
}

function isValidScorePair(p1: number, p2: number, gamesPerSet: number): boolean {
  return gamesPerSet !== 0 && Number.isInteger(p1) && Number.isInteger(p2) && p1 >= 0 && p2 >= 0;
}

export function validateSetScore(
  p1: number,
  p2: number,
  rules: MatchFormatRules,
): { complete: boolean; inTiebreak: boolean; winner?: "PLAYER_1" | "PLAYER_2"; isTiebreak?: boolean } {
  if (!isValidScorePair(p1, p2, rules.gamesPerSet)) return { complete: false, inTiebreak: false };

  const max = Math.max(p1, p2);
  const min = Math.min(p1, p2);
  const winner: "PLAYER_1" | "PLAYER_2" = p1 >= p2 ? "PLAYER_1" : "PLAYER_2";
  const tb = rules.tiebreakAt;

  if (max >= rules.gamesPerSet && max - min >= 2) return { complete: true, inTiebreak: false, winner, isTiebreak: false };
  if (rules.useTiebreak && tb > 0 && max === tb + 1 && min === tb) return { complete: true, inTiebreak: false, winner, isTiebreak: true };
  return { complete: false, inTiebreak: Boolean(rules.useTiebreak && tb > 0 && p1 === tb && p2 === tb) };
}
