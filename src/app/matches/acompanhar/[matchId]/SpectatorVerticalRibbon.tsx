'use client';

import React, { useState } from 'react';
import type { SpectatorMarker, SpectatorPoint } from '@/core/spectate';
import { buildTimelineItems } from './spectator-timeline-items.logic';
import { SpectatorScoreEditMarker } from './SpectatorScoreEditMarker';
import { SpectatorRibbonPointRow } from './SpectatorRibbonPointRow';

function getCloseLabel(
  isGuestView: boolean,
  isGameBreak: boolean,
  prevSet: number,
  point: SpectatorPoint,
  winnerName: string,
): string | null {
  if (!isGuestView || !isGameBreak) return null;
  if (prevSet !== point.setNumber) return `Set ${point.setNumber} encerrado · ${winnerName}`;
  return `${winnerName} fechou o game ${point.gameNumber}`;
}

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
      return <SpectatorScoreEditMarker key={`marker-${item.marker.kind}-${item.marker.at}-${idx}`} marker={item.marker} />;
    }
    const p = item.point;
    const gameKey = `${p.setNumber}-${p.gameNumber}`;
    const showGame = gameKey !== lastGameKey;
    const isGameBreak = idx > 0 && showGame;
    lastGameKey = gameKey;
    const prevItem = idx > 0 ? reversed[idx - 1] : null;
    const prevSet = prevItem?.type === 'point' ? prevItem.point.setNumber : p.setNumber;
    const winnerName = p.winnerSide === 'side1' ? side1Initials : side2Initials;
    return (
      <SpectatorRibbonPointRow
        key={p.id}
        point={p}
        side1Initials={side1Initials}
        side2Initials={side2Initials}
        showGame={showGame}
        isGameBreak={isGameBreak}
        closeLabel={getCloseLabel(isGuestView, isGameBreak, prevSet, p, winnerName)}
        showLegendTooltips={showLegendTooltips}
        isSelected={inspected?.seq === p.seq}
        onSelectSeq={selectSeq}
      />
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
