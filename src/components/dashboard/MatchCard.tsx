'use client';

import { useCallback } from 'react';
import { findCurrentSetIndex, getMaxSetsForFormat } from '@/components/scoring/scoreboard-card-logic';
import { abbreviateDoublesName } from '@/components/scoring/doubles-name-abbreviation.logic';
import { MatchCardHeader } from './match-card-header';
import { MatchCardScoreTable } from './match-card-score-grid';
import { useMatchCardData } from './use-match-card-data';
import { checkPlayerOwnClub, checkPlayerOwnCoach, determineWinner } from './match-card-ownership';
import { resolveCreatorBadges } from './match-card-creator-badge.logic';
import { MatchCardFinishedFooter } from './match-card-finished-footer';
import { MatchCardScheduledFooter } from './match-card-scheduled-footer';
import { MatchCardDates } from './match-card-dates';
import type { MatchCardProps } from './match-card-types';

export type { DashboardMatchPayload, MatchCardProps } from './match-card-types';

export function MatchCard({
  match, onClick, onReport, onFinish, onDelete, onEditScore,
  onResumeMatch, onSetSummary, onEditInfo, onShare, ctId, ctName, userId, followedPlayerIds,
}: MatchCardProps) {
  const d = useMatchCardData(match);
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

  const { p1CreatorBadge, p2CreatorBadge } = resolveCreatorBadges({
    createdByName: match.createdByName ?? match.createdByUser?.name ?? null,
    isP1Own: Boolean(isP1OwnClub || isP1OwnAthlete),
    isP2Own: Boolean(isP2OwnClub || isP2OwnAthlete),
  });

  const { isWinnerP1, isWinnerP2 } = determineWinner(
    d.isFinished, match, d.setsWonP1, d.setsWonP2, d.isCurrentSetMT, d.displayedSets,
  );

  const onPrimaryClick = useCallback(() => { onClick?.(match); }, [onClick, match]);

  const courtType = match.courtType ?? 'HARD';
  const courtBorderClass = d.isFinished
    ? 'border-l-4 border-emerald-600 dark:border-telemetry-volt dark:shadow-[0_0_12px_rgba(204,255,0,0.35)]'
    : `border-l-3 border-[rgb(var(--telemetry-court-${courtType.toLowerCase()}))]`;

  const finishedCardClass = d.isFinished
    ? 'bg-emerald-50/40 dark:bg-[#0c1424] border-emerald-500/40 dark:border-telemetry-volt/30 dark:ring-1 dark:ring-telemetry-volt/25 shadow-md'
    : 'bg-telemetry-card border-telemetry-border/10';

  return (
    <div
      data-testid={`match-card-${match.id}`}
      className={`rounded-xl border shadow-sm transition-all ${finishedCardClass} ${onClick ? 'cursor-pointer hover:shadow-md hover:border-telemetry-border/20 hover:bg-telemetry-elevated' : ''} ${courtBorderClass}`}
      onClick={onPrimaryClick}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `Partida: ${p1Name} vs ${p2Name}` : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPrimaryClick(); }
      }}
    >
      <MatchCardHeader
        match={match}
        isCreator={userId ? match.createdByUserId === userId : true}
        isSuspended={d.isSuspendedAnnotation}
        isFinished={d.isFinished}
        isLiveOrSuspended={d.isLiveOrSuspended}
        onReport={onReport}
        onFinish={onFinish}
        onDelete={onDelete}
        onEditScore={onEditScore}
        onResumeMatch={onResumeMatch}
        onSetSummary={onSetSummary}
        onEditInfo={onEditInfo}
        onShare={onShare}
      />

      <MatchCardScoreTable
        displayedSets={d.isLiveOrSuspended ? d.paddedSets : d.displayedSets}
        columnTitles={columnTitles}
        p1Name={p1Name}
        p2Name={p2Name}
        p1Club={d.p1Origin}
        p2Club={d.p2Origin}
        p1CreatedBy={match.player1.createdByName ?? null}
        p2CreatedBy={match.player2.createdByName ?? null}
        p1CreatorBadge={p1CreatorBadge}
        p2CreatorBadge={p2CreatorBadge}
        isP1OwnClub={isP1OwnClub}
        isP2OwnClub={isP2OwnClub}
        isP1OwnAthlete={isP1OwnAthlete}
        isP2OwnAthlete={isP2OwnAthlete}
        isWinnerP1={isWinnerP1}
        isWinnerP2={isWinnerP2}
        isFinished={d.isFinished}
        ctId={ctId}
        isServerP1={d.isServerP1}
        isServerP2={d.isServerP2}
        isLiveOrSuspended={d.isLiveOrSuspended}
        currentGame={d.currentGame}
        isCurrentSetMT={d.isCurrentSetMT}
        lastSetTiebreakScore={d.lastSetTiebreakScore}
        currentSetIndex={findCurrentSetIndex(d.displayedSets, format as any, { player1: d.setsWonP1, player2: d.setsWonP2 }, d.isFinished)}
      />

      <MatchCardDates match={match} />
      {d.isFinished ? <MatchCardFinishedFooter match={match} /> : <MatchCardScheduledFooter match={match} />}
    </div>
  );
}
