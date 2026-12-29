import { findCurrentSetIndex, getMaxSetsForFormat } from '@/components/scoring/scoreboard-card-logic';
import { abbreviateDoublesName } from '@/components/scoring/doubles-name-abbreviation.logic';
import { isAvulsoAthlete } from '@/core/athlete/athlete-kind';
import { checkPlayerOwnClub, checkPlayerOwnCoach, determineWinner } from './match-card-ownership';
import { resolveCreatorBadges } from './match-card-creator-badge.logic';
import type { DashboardMatchPayload } from './match-card-types';
import type { useMatchCardData } from './use-match-card-data';

const COURT_BORDER_CLASS: Record<string, string> = {
  CLAY: 'border-l-4 border-telemetry-court-clay',
  GRASS: 'border-l-4 border-telemetry-court-grass',
  HARD: 'border-l-4 border-telemetry-court-hard',
};

type MatchCardData = ReturnType<typeof useMatchCardData>;

function isSideAvulso(main: DashboardMatchPayload['player1'], partner?: DashboardMatchPayload['player1Partner']): boolean {
  return isAvulsoAthlete(main) || Boolean(partner && isAvulsoAthlete(partner));
}

export function buildMatchCardViewModel(params: {
  match: DashboardMatchPayload;
  d: MatchCardData;
  ctId?: string | null;
  ctName?: string | null;
  userId?: string | null;
  followedPlayerIds?: readonly string[] | string[] | null;
}) {
  const { match, d, ctId, ctName, userId, followedPlayerIds } = params;
  const format = match.format as string;
  const maxSets = getMaxSetsForFormat(format as any);
  const setCount = d.isLiveOrSuspended ? Math.max(d.paddedSets.length, maxSets) : Math.max(d.displayedSets.length, 1);
  const columnTitles = Array.from({ length: setCount }, (_, i) => `Set ${i + 1}`);

  const p1Name = abbreviateDoublesName(match.player1.name, match.player1Partner?.name ?? undefined);
  const p2Name = abbreviateDoublesName(match.player2.name, match.player2Partner?.name ?? undefined);

  const isP1OwnClub = checkPlayerOwnClub(match.player1, match.player1Partner, ctId, ctName, match.ctId);
  const isP2OwnClub = checkPlayerOwnClub(match.player2, match.player2Partner, ctId, ctName, match.ctId);
  const isP1OwnAthlete = checkPlayerOwnCoach(match.player1, match.player1Partner, userId, followedPlayerIds, ctId);
  const isP2OwnAthlete = checkPlayerOwnCoach(match.player2, match.player2Partner, userId, followedPlayerIds, ctId);
  const isP1Avulso = isSideAvulso(match.player1, match.player1Partner);
  const isP2Avulso = isSideAvulso(match.player2, match.player2Partner);

  const { p1CreatorBadge, p2CreatorBadge } = resolveCreatorBadges({
    createdByName: match.createdByName ?? match.createdByUser?.name ?? null,
    isP1Own: Boolean(isP1OwnClub || isP1OwnAthlete),
    isP2Own: Boolean(isP2OwnClub || isP2OwnAthlete),
  });

  const { isWinnerP1, isWinnerP2 } = determineWinner(
    d.isFinished, match, d.setsWonP1, d.setsWonP2, d.isCurrentSetMT, d.displayedSets,
  );

  const courtType = (match.courtType ?? 'HARD').toUpperCase();
  const courtBorderClass = d.isFinished
    ? 'border-l-4 border-telemetry-volt dark:shadow-[0_0_12px_rgba(204,255,0,0.35)]'
    : (COURT_BORDER_CLASS[courtType] ?? COURT_BORDER_CLASS.HARD);

  const finishedCardClass = d.isFinished
    ? 'bg-telemetry-card border-telemetry-volt/35 dark:ring-1 dark:ring-telemetry-volt/25 shadow-md'
    : 'bg-telemetry-card border-telemetry-border/10';

  const currentSetIndex = findCurrentSetIndex(
    d.displayedSets,
    format as any,
    { player1: d.setsWonP1, player2: d.setsWonP2 },
    d.isFinished,
  );

  return {
    columnTitles, p1Name, p2Name,
    isP1OwnClub, isP2OwnClub, isP1OwnAthlete, isP2OwnAthlete, isP1Avulso, isP2Avulso,
    p1CreatorBadge, p2CreatorBadge,
    isWinnerP1, isWinnerP2,
    courtBorderClass, finishedCardClass,
    currentSetIndex,
    isCreator: userId ? match.createdByUserId === userId : true,
  };
}
