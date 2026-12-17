import { useMemo } from 'react';
import type { TimelinePoint } from '@/core/scoring/types';
import { buildRibbonItems, type RibbonItem } from './fio-do-jogo-ribbon.logic';
import { FioDoJogoRibbonBead } from './advanced-stats-fio-do-jogo-ribbon-bead';
import { FioDoJogoRibbonInspect } from './advanced-stats-fio-do-jogo-ribbon-inspect';

interface Props {
  ribbonPoints: TimelinePoint[];
  inspectedPoint: TimelinePoint | null;
  onInspect: (point: TimelinePoint) => void;
  player1Name: string;
  player2Name: string;
  playerNameById?: Record<string, string>;
}

function renderDivider(entry: Exclude<RibbonItem, { kind: 'point' }>) {
  if (entry.kind === 'game-divider') {
    return (
      <div key={entry.key} data-testid="ribbon-game-divider" aria-hidden="true" className="flex flex-col items-center justify-center mx-0.5 self-stretch">
        {entry.isTiebreakEntry && <span className="text-[7px] font-bold text-telemetry-text-muted leading-none mb-0.5">TB</span>}
        <span className="w-px flex-1 bg-telemetry-border/40 dark:bg-white/20" />
      </div>
    );
  }
  const badge = (
    <span data-testid={entry.isInitial ? 'ribbon-set-marker' : undefined} className="text-[9px] font-bold uppercase px-1 py-0.5 rounded bg-telemetry-elevated dark:bg-white/10 text-telemetry-text-muted self-center">
      {entry.label}
    </span>
  );
  if (entry.isInitial) return <div key={entry.key} className="flex items-center mr-0.5">{badge}</div>;
  return (
    <div key={entry.key} data-testid="ribbon-set-divider" aria-hidden="true" className="flex items-center gap-1 mx-1.5 self-stretch">
      <span className="w-0.5 self-stretch bg-telemetry-volt/60 dark:bg-telemetry-volt/50 rounded-full" />
      {badge}
    </div>
  );
}

/** Two-row chronological point-by-point ribbon with set and game dividers. */
export function FioDoJogoRibbon({ ribbonPoints, inspectedPoint, onInspect, player1Name, player2Name, playerNameById }: Props) {
  const items = useMemo(() => buildRibbonItems(ribbonPoints), [ribbonPoints]);
  if (ribbonPoints.length === 0) return null;

  return (
    <div className="bg-telemetry-card/70 dark:bg-black/20 rounded-xl border border-telemetry-border/15 dark:border-white/5 p-3.5">
      <div className="flex items-center justify-between text-xs mb-2">
        <span className="font-bold text-telemetry-text-primary uppercase tracking-wider text-[11px]">
          Fita Ponto-a-Ponto
        </span>
        <span className="text-[10px] text-telemetry-text-muted">Passe o mouse ou toque para inspecionar cada ponto</span>
      </div>
      <div className="overflow-x-auto pb-2 pt-1">
        <div className="flex items-stretch gap-1 min-w-max">
          <div className="sticky left-0 z-20 flex flex-col justify-between gap-1.5 pr-2.5 mr-1 w-28 sm:w-36 shrink-0 bg-telemetry-card border-r border-telemetry-border/20 dark:border-white/10">
            <div className="h-6 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-telemetry-volt shrink-0" />
              <span className="text-[11px] font-semibold text-telemetry-text-primary truncate" title={player1Name}>{player1Name}</span>
            </div>
            <div className="h-6 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-telemetry-text-muted/60 dark:bg-white/90 shrink-0" />
              <span className="text-[11px] font-semibold text-telemetry-text-muted truncate" title={player2Name}>{player2Name}</span>
            </div>
          </div>
          {items.map((entry) => {
            if (entry.kind !== 'point') return renderDivider(entry);
            const { point, badgeChar, key } = entry;
            const isP1 = point.winner === 'PLAYER_1';
            const bead = (
              <FioDoJogoRibbonBead
                point={point}
                badgeChar={badgeChar}
                isSelected={inspectedPoint?.pointNumber === point.pointNumber}
                onInspect={onInspect}
                player1Name={player1Name}
                player2Name={player2Name}
              />
            );
            return (
              <div key={key} className="flex flex-col items-center justify-between gap-1.5 w-6 shrink-0">
                <div className="h-6 w-6 flex items-center justify-center">{isP1 ? bead : null}</div>
                <div className="h-6 w-6 flex items-center justify-center">{!isP1 ? bead : null}</div>
              </div>
            );
          })}
        </div>
      </div>
      <FioDoJogoRibbonInspect
        inspectedPoint={inspectedPoint}
        ribbonPoints={ribbonPoints}
        onInspect={onInspect}
        player1Name={player1Name}
        player2Name={player2Name}
        playerNameById={playerNameById}
      />
    </div>
  );
}
