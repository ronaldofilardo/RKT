import type { ScoringEngineConfig, TennisFormat, DoublesConfig, Side } from './types';

export interface MatchLikeForEngine {
  format: string | TennisFormat;
  player1Id?: string | null;
  player2Id?: string | null;
  player1?: { id: string; name?: string };
  player2?: { id: string; name?: string };
  initialServerId?: string | null;
  matchType?: 'SINGLES' | 'DOUBLES' | string | null;
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
  player1Partner?: { id: string; name?: string } | null;
  player2Partner?: { id: string; name?: string } | null;
  doublesSetup?: unknown;
  scoreState?: unknown;
}

type DoublesSetupShape = { serveOrder?: Record<Side, [string, string]>; receiveDeuce?: Record<Side, string> };

function resolveDoublesConfig(
  match: MatchLikeForEngine,
  p1Id: string,
  p2Id: string,
  p1PartnerId: string,
  p2PartnerId: string,
): DoublesConfig {
  const rawSetup = (typeof match.doublesSetup === 'object' && match.doublesSetup !== null ? match.doublesSetup : undefined) as DoublesSetupShape | undefined;
  const scoreStateObj = match.scoreState as Record<string, unknown> | null;
  const nestedState = scoreStateObj?.state as Record<string, unknown> | undefined;
  const stateDoubles = (scoreStateObj?.doubles ?? nestedState?.doubles) as DoublesSetupShape | undefined;

  return {
    members: { player1: [p1Id, p1PartnerId], player2: [p2Id, p2PartnerId] },
    initial: {
      serveOrder: stateDoubles?.serveOrder ?? rawSetup?.serveOrder ?? { player1: [p1Id, p1PartnerId], player2: [p2Id, p2PartnerId] },
      receiveDeuce: stateDoubles?.receiveDeuce ?? rawSetup?.receiveDeuce ?? { player1: p1Id, player2: p2Id },
    },
  };
}

function resolveMatchSideIds(match: MatchLikeForEngine) {
  const p1Id = match.player1Id ?? match.player1?.id ?? '';
  const p2Id = match.player2Id ?? match.player2?.id ?? '';
  const p1PartnerId = match.player1PartnerId ?? match.player1Partner?.id ?? null;
  const p2PartnerId = match.player2PartnerId ?? match.player2Partner?.id ?? null;
  return { p1Id, p2Id, p1PartnerId, p2PartnerId };
}

/**
 * Constrói a configuração ScoringEngineConfig unificada a partir de qualquer objeto de partida.
 */
export function buildEngineConfig(match: MatchLikeForEngine): ScoringEngineConfig {
  const { p1Id, p2Id, p1PartnerId, p2PartnerId } = resolveMatchSideIds(match);
  const isDoubles = match.matchType === 'DOUBLES' || Boolean(p1PartnerId && p2PartnerId);
  const doubles = isDoubles && p1PartnerId && p2PartnerId
    ? resolveDoublesConfig(match, p1Id, p2Id, p1PartnerId, p2PartnerId)
    : undefined;

  return {
    format: match.format as TennisFormat,
    player1Id: p1Id,
    player2Id: p2Id,
    initialServerId: match.initialServerId || p1Id,
    ...(doubles ? { doubles } : {}),
  };
}
