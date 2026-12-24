'use client';

import React from 'react';
import type { SpectatorMarker, SpectatorPoint } from '@/core/spectate';
import { buildTimelineItems } from './spectator-timeline-items.logic';
import { SpectatorScoreEditMarker } from './SpectatorScoreEditMarker';
import { DetailLegend } from './SpectatorDetailLegend';
import { getWinnerInitials } from './spectator-timeline-initials.logic';
import { SpectatorTimelineRow } from './SpectatorTimelineRow';
import { SpectatorVerticalRibbon } from './SpectatorVerticalRibbon';

export function SpectatorTimeline({
  points,
  side1Label,
  side2Label,
  markers = [],
  viewMode = 'ribbon',
  showLegendTooltips = true,
  selectedSeq,
  onSelectSeq,
  isGuestView = false,
}: {
  points: SpectatorPoint[];
  side1Label: string;
  side2Label: string;
  markers?: SpectatorMarker[];
  viewMode?: 'ribbon' | 'list';
  showLegendTooltips?: boolean;
  selectedSeq?: number | null;
  onSelectSeq?: (seq: number) => void;
  isGuestView?: boolean;
}) {
  if (points.length === 0 && markers.length === 0) {
    return (
      <div className="py-6 text-center font-sans tabular-nums text-xs text-telemetry-text-muted">
        Nenhum ponto registrado até o momento.
      </div>
    );
  }

  const side1Initials = getWinnerInitials(side1Label);
  const side2Initials = getWinnerInitials(side2Label);
  const reversed = buildTimelineItems(points, markers).reverse();
  const hasAnyDetail = points.some((p) => Boolean(p.details));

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
    const gameKey = `${item.point.setNumber}-${item.point.gameNumber}`;
    const showGame = gameKey !== lastGameKey;
    lastGameKey = gameKey;
    return (
      <SpectatorTimelineRow
        key={item.point.id}
        point={item.point}
        showGame={showGame}
        showLegendTooltips={showLegendTooltips}
      />
    );
  });

  return (
    <div className="px-4">
      {viewMode === 'ribbon' ? (
        <SpectatorVerticalRibbon
          points={points}
          markers={markers}
          side1Initials={side1Initials}
          side2Initials={side2Initials}
          showLegendTooltips={showLegendTooltips}
          selectedSeq={selectedSeq}
          onSelectSeq={onSelectSeq}
          isGuestView={isGuestView}
        />
      ) : (
        <>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 border-b border-telemetry-border/15 py-2 text-[10px] font-semibold uppercase tracking-wide text-telemetry-text-muted">
            <span className="truncate text-right text-telemetry-text-primary">Ponto de: {side1Initials}</span>
            <span className="w-[88px] shrink-0 whitespace-nowrap text-center">Game · Placar</span>
            <span className="truncate text-left text-telemetry-volt">Ponto de: {side2Initials}</span>
          </div>
          <div className="divide-y divide-telemetry-border/5" aria-label="Linha do tempo de pontos">
            {rows}
            {hasAnyDetail && <DetailLegend />}
          </div>
        </>
      )}
    </div>
  );
}
