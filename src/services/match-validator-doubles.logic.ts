import type { MatchScoreState } from "@/schemas/match";
import type { MatchData, ValidationResult } from "./match-validator-types";

function isValidPairOrder(order: unknown, members: Set<string>): boolean {
  return Array.isArray(order) && order.length === 2 && order[0] !== order[1]
    && members.has(order[0]) && members.has(order[1]);
}

function isValidServeIndex(idx: unknown): boolean {
  return idx === 0 || idx === 1;
}

export function validateDoublesState(
  state: MatchScoreState | null,
  match: MatchData,
): ValidationResult | null {
  if (match.matchType !== "DOUBLES" || !state?.doubles) return null;

  const { doubles } = state;
  const p1Members = new Set([match.player1Id, match.player1PartnerId].filter(Boolean) as string[]);
  const p2Members = new Set([match.player2Id, match.player2PartnerId].filter(Boolean) as string[]);

  const p1Order = doubles.serveOrder?.player1;
  const p2Order = doubles.serveOrder?.player2;
  if (!Array.isArray(p1Order) || p1Order.length !== 2 || !Array.isArray(p2Order) || p2Order.length !== 2) {
    return { error: "INVALID_DOUBLES_STATE: serveOrder deve conter 2 jogadores para cada lado", valid: false };
  }
  if (!isValidPairOrder(p1Order, p1Members)) {
    return { error: "INVALID_DOUBLES_STATE: serveOrder do player1 deve conter os 2 membros da dupla", valid: false };
  }
  if (!isValidPairOrder(p2Order, p2Members)) {
    return { error: "INVALID_DOUBLES_STATE: serveOrder do player2 deve conter os 2 membros da dupla", valid: false };
  }
  if (!isValidServeIndex(doubles.serveIndex?.player1)) {
    return { error: "INVALID_DOUBLES_STATE: serveIndex do player1 deve ser 0 ou 1", valid: false };
  }
  if (!isValidServeIndex(doubles.serveIndex?.player2)) {
    return { error: "INVALID_DOUBLES_STATE: serveIndex do player2 deve ser 0 ou 1", valid: false };
  }
  if (!p1Members.has(doubles.receiveDeuce?.player1)) {
    return { error: "INVALID_DOUBLES_STATE: receiveDeuce do player1 deve ser membro da dupla", valid: false };
  }
  if (!p2Members.has(doubles.receiveDeuce?.player2)) {
    return { error: "INVALID_DOUBLES_STATE: receiveDeuce do player2 deve ser membro da dupla", valid: false };
  }
  return null;
}
