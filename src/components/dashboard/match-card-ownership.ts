import type { MatchPlayerPayload } from './match-card-types';

function matchesActiveClub(
  p: MatchPlayerPayload | null | undefined,
  activeCtId: string,
  activeCtName: string | null | undefined,
  matchCtId: string | null | undefined,
): boolean {
  if (!p) return false;
  if (p.playerCts?.some((pc) => pc.ctId === activeCtId) || p.clubId === activeCtId) return true;
  const normalizedCtName = activeCtName?.trim().toLowerCase();
  const normalizedPlayerClub = p.club?.trim().toLowerCase();
  if (p.club && (p.club === activeCtId || (normalizedCtName && normalizedPlayerClub === normalizedCtName))) return true;
  return Boolean(matchCtId === activeCtId && (!p.club || (normalizedCtName && normalizedPlayerClub === normalizedCtName)));
}

export function checkPlayerOwnClub(
  p1: MatchPlayerPayload,
  p1Partner: MatchPlayerPayload | null | undefined,
  activeCtId: string | null | undefined,
  activeCtName: string | null | undefined,
  matchCtId: string | null | undefined,
): boolean {
  if (!activeCtId || activeCtId === 'PARTICULAR') return false;
  return matchesActiveClub(p1, activeCtId, activeCtName, matchCtId)
    || matchesActiveClub(p1Partner, activeCtId, activeCtName, matchCtId);
}

export function checkPlayerOwnCoach(
  p1: MatchPlayerPayload,
  p1Partner: MatchPlayerPayload | null | undefined,
  userId: string | null | undefined,
  followedPlayerIds: readonly string[] | string[] | null | undefined,
  activeCtId: string | null | undefined,
): boolean {
  if (activeCtId && activeCtId !== 'PARTICULAR') return false;
  const isOwn = (p?: MatchPlayerPayload | null) =>
    Boolean(p && ((userId && p.createdByUserId === userId) || (p.id && followedPlayerIds?.includes(p.id))));
  return isOwn(p1) || isOwn(p1Partner);
}

function isSideWinner(
  winnerId: string | null | undefined,
  playerId: string | undefined,
  partnerId: string | undefined,
  wonSets: boolean,
  wonMt: boolean,
): boolean {
  return Boolean(winnerId && (winnerId === playerId || winnerId === partnerId)) || wonSets || wonMt;
}

export function determineWinner(
  isFinished: boolean,
  match: { winnerId?: string | null; player1: { id?: string }; player2: { id?: string }; player1Partner?: { id?: string } | null; player2Partner?: { id?: string } | null },
  setsWonP1: number,
  setsWonP2: number,
  isCurrentSetMT: boolean,
  displayedSets: Array<{ player1: number; player2: number }>,
): { isWinnerP1: boolean; isWinnerP2: boolean } {
  if (!isFinished) return { isWinnerP1: false, isWinnerP2: false };
  const s0 = displayedSets[0];
  return {
    isWinnerP1: isSideWinner(match.winnerId, match.player1.id, match.player1Partner?.id, setsWonP1 > setsWonP2, isCurrentSetMT && (s0?.player1 ?? 0) > (s0?.player2 ?? 0)),
    isWinnerP2: isSideWinner(match.winnerId, match.player2.id, match.player2Partner?.id, setsWonP2 > setsWonP1, isCurrentSetMT && (s0?.player2 ?? 0) > (s0?.player1 ?? 0)),
  };
}
