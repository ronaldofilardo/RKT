'use client';

import React, { useMemo } from 'react';
import type { SpectatorView } from '@/core/spectate';
import type { ScoreboardScoreState } from '@/components/scoring/scoreboard-card.types';
import { buildSpectatorScoreboardProps, countWonSetsForSpectator } from './spectator-scoreboard.logic';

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
  const { sets, isFinished, winner, server } = scoreState as ScoreboardScoreState;
  const serverSide = server;

  const { player1: p1Sets, player2: p2Sets } = countWonSetsForSpectator(sets ?? [], props.format);

  const currentSet = (sets ?? [])[(sets ?? []).length - 1];
  const p1Current = currentSet?.isTiebreak && currentSet.tiebreakScore ? currentSet.tiebreakScore.player1 : currentSet?.player1 ?? 0;
  const p2Current = currentSet?.isTiebreak && currentSet.tiebreakScore ? currentSet.tiebreakScore.player2 : currentSet?.player2 ?? 0;

  const p1Score = isFinished ? p1Sets : p1Current;
  const p2Score = isFinished ? p2Sets : p2Current;

  const p1DisplayName = displayNames?.player1 ?? player1.name;
  const p2DisplayName = displayNames?.player2 ?? player2.name;

  return (
    <div className="shrink-0 bg-telemetry-card">
      <div className={`border-b border-telemetry-border/10 px-4 py-2 transition-opacity ${isDimmed ? 'opacity-70' : 'opacity-100'}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="text-left min-w-0">
            <p className="flex items-center gap-1 font-sans tabular-nums text-sm text-telemetry-text-muted truncate">
              {!isFinished && showServerIcon && serverSide === 'player1' && (
                <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-telemetry-volt" aria-label="Sacando" title="Sacando" />
              )}
              <span className="truncate">{p1DisplayName}</span>
            </p>
            <p className={`font-sans tabular-nums text-2xl font-bold ${isFinished && winner === 'player1' ? 'text-telemetry-volt' : 'text-telemetry-text-primary'}`}>
              {p1Score}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center shrink-0">
            {isFinished ? (
              <>
                <p className="font-sans tabular-nums text-sm text-telemetry-text-muted">Final</p>
                {winner && (
                  <p className="font-sans tabular-nums text-[11px] text-telemetry-volt">
                    {winner === 'player1' ? p1DisplayName : p2DisplayName} venceu
                  </p>
                )}
              </>
            ) : gamePoints ? (
              <div className="flex items-center justify-center gap-1.5">
                <span className={`px-2 py-0.5 rounded text-[11px] font-sans tabular-nums font-semibold ${
                  serverSide === 'player1' ? 'bg-telemetry-text-primary text-telemetry-base' : 'bg-telemetry-volt/20 text-telemetry-volt'
                }`}>
                  {gamePoints.player1}
                </span>
                <span className="font-sans tabular-nums text-xs text-telemetry-text-muted">{gamePoints.title ?? 'Pts'}</span>
                <span className={`px-2 py-0.5 rounded text-[11px] font-sans tabular-nums font-semibold ${
                  serverSide === 'player2' ? 'bg-telemetry-volt text-telemetry-base' : 'bg-telemetry-volt/20 text-telemetry-volt'
                }`}>
                  {gamePoints.player2}
                </span>
              </div>
            ) : (
              <p className="font-sans tabular-nums text-lg text-telemetry-text-muted">–</p>
            )}
          </div>

          <div className="text-right min-w-0">
            <p className="flex items-center justify-end gap-1 font-sans tabular-nums text-sm text-telemetry-text-muted truncate">
              <span className="truncate">{p2DisplayName}</span>
              {!isFinished && showServerIcon && serverSide === 'player2' && (
                <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-telemetry-volt" aria-label="Sacando" title="Sacando" />
              )}
            </p>
            <p className={`font-sans tabular-nums text-2xl font-bold ${isFinished && winner === 'player2' ? 'text-telemetry-volt' : 'text-telemetry-text-primary'}`}>
              {p2Score}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}