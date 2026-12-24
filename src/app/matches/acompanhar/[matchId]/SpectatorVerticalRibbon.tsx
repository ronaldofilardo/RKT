'use client';

import React, { useState } from 'react';
import type { SpectatorMarker, SpectatorPoint } from '@/core/spectate';
import { buildTimelineItems } from './spectator-timeline-items.logic';
import { Tooltip } from '@/components/ui/tooltip';
import { SpectatorScoreEditMarker } from './SpectatorScoreEditMarker';
import { beadClasses, resolveSpectatorBeadLabel } from './spectator-ribbon.logic';
import { getSpectatorChipTooltip } from './spectator-chip-tooltip.logic';

export function SpectatorVerticalRibbon({
  points,
  markers,
  side1Initials,
  side2Initials,
  showLegendTooltips = true,
  selectedSeq: controlledSeq,
  onSelectSeq,
  isGuestView = false,
}: {
  points: SpectatorPoint[];
  markers: SpectatorMarker[];
  side1Initials: string;
  side2Initials: string;
  showLegendTooltips?: boolean;
  selectedSeq?: number | null;
  onSelectSeq?: (seq: number) => void;
  isGuestView?: boolean;
}) {
  const [internalSeq, setInternalSeq] = useState<number | null>(() => points[points.length - 1]?.seq ?? null);
  const activeSeq = controlledSeq !== undefined ? controlledSeq : internalSeq;
  const selectSeq = (seq: number) => {
    setInternalSeq(seq);
    onSelectSeq?.(seq);
  };
  const inspected = points.find((p) => p.seq === activeSeq) ?? points[points.length - 1] ?? null;
  const reversed = buildTimelineItems(points, markers).reverse();

  let lastGameKey = '';
  const rows = reversed.map((item, idx) => {
    if (item.type === 'marker') {
      return (
        <SpectatorScoreEditMarker
          key={`marker-${item.marker.kind}-${item.marker.at}-${idx}`}
          marker={item.marker}
        />
      );
    }
    const p = item.point;
    const isSide1 = p.winnerSide === 'side1';
    const gameKey = `${p.setNumber}-${p.gameNumber}`;
    const showGame = gameKey !== lastGameKey;
    const isGameBreak = idx > 0 && showGame;
    lastGameKey = gameKey;
    const winnerName = isSide1 ? side1Initials : side2Initials;
    const prevSet = idx > 0 && reversed[idx - 1].type === 'point' ? (reversed[idx - 1] as { point: SpectatorPoint }).point.setNumber : p.setNumber;
    const closeLabel = isGuestView && isGameBreak
      ? (prevSet !== p.setNumber ? `Set ${p.setNumber} encerrado · ${winnerName}` : `${winnerName} fechou o game ${p.gameNumber}`)
      : null;
    const centerLabel = showGame ? `G${p.gameNumber}${p.scoreAfter ? ` · ${p.scoreAfter}` : ''}` : (p.scoreAfter || '–');
    const beadLabel = resolveSpectatorBeadLabel(p.type);
    const bead = (
      <Tooltip content={showLegendTooltips ? getSpectatorChipTooltip(beadLabel) : ''} align={isSide1 ? 'end' : 'start'}>
        <button
          type="button"
          onClick={() => selectSeq(p.seq)}
          onMouseEnter={() => selectSeq(p.seq)}
          aria-label={`Ponto ${p.seq}: ${winnerName}`}
          className={beadClasses(isSide1, Boolean(p.isBreakPoint), inspected?.seq === p.seq)}
        >
          {beadLabel}
        </button>
      </Tooltip>
    );

    return (
      <React.Fragment key={p.id}>
        {isGameBreak && (
          <div className="mt-1 border-t border-telemetry-border/25 pt-1.5 text-center">
            {closeLabel && <span className="text-[10px] font-medium text-telemetry-text-muted">{closeLabel}</span>}
          </div>
        )}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-1">
          <div className="flex justify-end">{isSide1 ? bead : null}</div>
          <span className={`w-[88px] shrink-0 text-center font-sans tabular-nums text-[11px] whitespace-nowrap ${showGame ? 'font-semibold text-telemetry-text-primary' : 'text-telemetry-text-muted'}`}>
            {centerLabel}
          </span>
          <div className="flex justify-start">{!isSide1 ? bead : null}</div>
        </div>
      </React.Fragment>
    );
  });

  return (
    <div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-telemetry-border/15 py-2 text-[10px] font-semibold uppercase tracking-wide text-telemetry-text-muted">
        <span className="truncate text-right text-telemetry-text-primary">Ponto de: {side1Initials}</span>
        <span className="w-[88px] shrink-0 whitespace-nowrap text-center">Game · Placar</span>
        <span className="truncate text-left text-telemetry-volt">Ponto de: {side2Initials}</span>
      </div>
      <div className="py-1" aria-label="Fita vertical ponto a ponto">
        {rows}
      </div>
    </div>
  );
}
