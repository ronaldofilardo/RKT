'use client';

import { useCallback } from 'react';
import { MatchCardHeader } from './match-card-header';
import { MatchCardScoreTable } from './match-card-score-grid';
import { useMatchCardData } from './use-match-card-data';
import { buildMatchCardViewModel } from './match-card-view-model.logic';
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
  const vm = buildMatchCardViewModel({ match, d, ctId, ctName, userId, followedPlayerIds });
  const onPrimaryClick = useCallback(() => { onClick?.(match); }, [onClick, match]);

  return (
    <div
      data-testid={`match-card-${match.id}`}
      className={`rounded-xl border shadow-sm transition-colors ${vm.finishedCardClass} ${onClick ? 'cursor-pointer hover:shadow-md hover:border-telemetry-border/20 hover:bg-telemetry-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-telemetry-blue' : ''} ${vm.courtBorderClass}`}
      onClick={onPrimaryClick}
      role={onClick ? 'button' : undefined}
      aria-label={onClick ? `Partida: ${vm.p1Name} vs ${vm.p2Name}` : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPrimaryClick(); }
      }}
    >
      <MatchCardHeader
        match={match}
        isCreator={vm.isCreator}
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
        columnTitles={vm.columnTitles}
        p1Name={vm.p1Name}
        p2Name={vm.p2Name}
        p1Club={d.p1Origin}
        p2Club={d.p2Origin}
        p1CreatedBy={match.player1.createdByName ?? null}
        p2CreatedBy={match.player2.createdByName ?? null}
        p1CreatorBadge={vm.p1CreatorBadge}
        p2CreatorBadge={vm.p2CreatorBadge}
        isP1OwnClub={vm.isP1OwnClub}
        isP2OwnClub={vm.isP2OwnClub}
        isP1OwnAthlete={vm.isP1OwnAthlete}
        isP2OwnAthlete={vm.isP2OwnAthlete}
        isP1Avulso={vm.isP1Avulso}
        isP2Avulso={vm.isP2Avulso}
        isWinnerP1={vm.isWinnerP1}
        isWinnerP2={vm.isWinnerP2}
        isFinished={d.isFinished}
        ctId={ctId}
        isServerP1={d.isServerP1}
        isServerP2={d.isServerP2}
        isLiveOrSuspended={d.isLiveOrSuspended}
        currentGame={d.currentGame}
        isCurrentSetMT={d.isCurrentSetMT}
        lastSetTiebreakScore={d.lastSetTiebreakScore}
        currentSetIndex={vm.currentSetIndex}
      />

      <MatchCardDates match={match} />
      {d.isFinished ? <MatchCardFinishedFooter match={match} /> : <MatchCardScheduledFooter match={match} />}
    </div>
  );
}
