import type { TennisFormat } from '@/core/scoring/types';
import type { SetEditData } from '@/core/scoring/edit-score-domain';
import type { CompletedSet, Player } from '@/core/scoring/edit-score-state';
import { calculateNextServer } from '@/core/scoring/edit-score-state';

export interface LiveEditServerParams {
  currentServer: Player;
  initialServer?: Player;
  matchFormat: TennisFormat;
  completedSets: SetEditData[];
  p1Val: number;
  p2Val: number;
  tiebreakP1Num: number;
  tiebreakP2Num: number;
  tiebreakComplete?: boolean;
  isMatchTiebreakSet: boolean;
  baselineGames?: { player1: number; player2: number };
  doubles?: { serveOrder?: Record<Player, [string, string]>; serveIndex?: Record<Player, 0 | 1> };
}

const otherSide = (side: Player): Player => (side === 'player1' ? 'player2' : 'player1');

function advanceServeIndex(startSide: Player, baseIdx: Record<Player, 0 | 1>, delta: number): Record<Player, 0 | 1> {
  const idx: Record<Player, 0 | 1> = { player1: baseIdx.player1, player2: baseIdx.player2 };
  let curSide = startSide;
  for (let i = 0; i < Math.abs(delta); i++) {
    if (delta > 0) {
      idx[curSide] = (idx[curSide] ^ 1) as 0 | 1;
      curSide = otherSide(curSide);
    } else {
      curSide = otherSide(curSide);
      idx[curSide] = (idx[curSide] ^ 1) as 0 | 1;
    }
  }
  return idx;
}

/** Calcula o lado e o atleta sacador ao vivo conforme games e tiebreak editados. */
export function computeLiveEditServer(params: LiveEditServerParams): { liveServer: Player; liveServerId?: string } {
  const {
    currentServer, initialServer, matchFormat, completedSets, p1Val, p2Val,
    tiebreakP1Num, tiebreakP2Num, tiebreakComplete, isMatchTiebreakSet, baselineGames, doubles,
  } = params;

  const mappedCompleted: CompletedSet[] = completedSets.map((s) => ({
    games: { player1: s.p1Games, player2: s.p2Games },
    winner: s.p1Games > s.p2Games ? 'player1' : 'player2',
    ...(s.tiebreakScore ? { tiebreakScore: s.tiebreakScore } : {}),
  }));
  const hasTbPoints = Boolean(tiebreakComplete || tiebreakP1Num > 0 || tiebreakP2Num > 0);
  const tbScore = hasTbPoints ? { player1: tiebreakP1Num, player2: tiebreakP2Num } : null;

  const liveServer = calculateNextServer({
    currentServer, initialServer, p1Games: p1Val, p2Games: p2Val,
    matchFormat, tiebreakScore: tbScore, completedSets: mappedCompleted,
  }) || currentServer;

  if (!doubles?.serveOrder) return { liveServer };

  const baseIdx: Record<Player, 0 | 1> = doubles.serveIndex
    ? { player1: doubles.serveIndex.player1, player2: doubles.serveIndex.player2 }
    : { player1: 0, player2: 0 };
  const idx = advanceServeIndex(currentServer, baseIdx, (p1Val + p2Val) - ((baselineGames?.player1 ?? 0) + (baselineGames?.player2 ?? 0)));

  if (hasTbPoints && (isMatchTiebreakSet || p1Val === p2Val)) {
    const s0 = calculateNextServer({
      currentServer, initialServer, p1Games: p1Val, p2Games: p2Val,
      matchFormat, tiebreakScore: { player1: 0, player2: 0 }, completedSets: mappedCompleted,
    }) || currentServer;
    const b = Math.floor((tiebreakP1Num + tiebreakP2Num + 1) / 2);
    const memberIdx = ((idx[liveServer] + Math.floor((b - (liveServer === s0 ? 0 : 1)) / 2)) % 2) as 0 | 1;
    return { liveServer, liveServerId: doubles.serveOrder[liveServer][memberIdx] };
  }

  return { liveServer, liveServerId: doubles.serveOrder[liveServer][idx[liveServer]] };
}
