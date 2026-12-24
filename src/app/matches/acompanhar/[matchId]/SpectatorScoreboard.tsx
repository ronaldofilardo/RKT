'use client';

import React, { useMemo } from 'react';
import type { SpectatorView } from '@/core/spectate';
import type { ScoreboardScoreState } from '@/components/scoring/scoreboard-card.types';
import { buildSpectatorScoreboardProps, countWonSetsForSpectator } from './spectator-scoreboard.logic';
import { SpectatorCenterStatus } from './spectator-scoreboard-center';

function readCurrentSetScore(currentSet: NonNullable<ScoreboardScoreState['sets']>[number] | undefined): { p1: number; p2: number } {
  if (currentSet?.isTiebreak && currentSet.tiebreakScore) {
    return { p1: currentSet.tiebreakScore.player1, p2: currentSet.tiebreakScore.player2 };
  }
  return { p1: currentSet?.player1 ?? 0, p2: currentSet?.player2 ?? 0 };
}

function ServerDot({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-telemetry-volt" aria-label="Sacando" title="Sacando" />;
}

export function SpectatorScoreboard({
  view,
  isDimmed,
  showServerIcon = false,
}: {
  view: SpectatorView;
  isDimmed?: boolean;
  showServerIcon?: boolean;
}) {
  const props = useMemo(() => buildSpectatorScoreboardProps(view), [view]);
  const { player1, player2, scoreState, gamePoints, displayNames } = props;
  const { sets = [], isFinished, winner, server } = scoreState as ScoreboardScoreState;
  const wonSets = countWonSetsForSpectator(sets, props.format);
  const current = readCurrentSetScore(sets[sets.length - 1]);
  const p1Score = isFinished ? wonSets.player1 : current.p1;
  const p2Score = isFinished ? wonSets.player2 : current.p2;
  const p1DisplayName = displayNames?.player1 ?? player1.name;
  const p2DisplayName = displayNames?.player2 ?? player2.name;
  const p1Text = isFinished && winner === 'player1' ? 'text-telemetry-volt' : 'text-telemetry-text-primary';
  const p2Text = isFinished && winner === 'player2' ? 'text-telemetry-volt' : 'text-telemetry-text-primary';
  const showDot = !isFinished && showServerIcon;

  return (
    <div className="shrink-0 bg-telemetry-card">
      <div className={`border-b border-telemetry-border/10 px-4 py-2 transition-opacity ${isDimmed ? 'opacity-70' : 'opacity-100'}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="text-left min-w-0">
            <p className="flex items-center gap-1 font-sans tabular-nums text-sm text-telemetry-text-muted truncate">
              <ServerDot visible={showDot && server === 'player1'} />
              <span className="truncate">{p1DisplayName}</span>
            </p>
            <p className={`font-sans tabular-nums text-2xl font-bold ${p1Text}`}>{p1Score}</p>
          </div>
          <div className="flex flex-col items-center justify-center shrink-0">
            <SpectatorCenterStatus
              isFinished={isFinished}
              winner={winner}
              p1DisplayName={p1DisplayName}
              p2DisplayName={p2DisplayName}
              gamePoints={gamePoints}
              serverSide={server}
            />
          </div>
          <div className="text-right min-w-0">
            <p className="flex items-center justify-end gap-1 font-sans tabular-nums text-sm text-telemetry-text-muted truncate">
              <span className="truncate">{p2DisplayName}</span>
              <ServerDot visible={showDot && server === 'player2'} />
            </p>
            <p className={`font-sans tabular-nums text-2xl font-bold ${p2Text}`}>{p2Score}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
