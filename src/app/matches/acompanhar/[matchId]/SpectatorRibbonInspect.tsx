'use client';

import React from 'react';
import type { SpectatorPoint } from '@/core/spectate';
import { Tooltip } from '@/components/ui/tooltip';
import { buildSpectatorDetailChips } from './spectator-point-detail.logic';
import { badgeClass } from './spectator-timeline-badge.logic';
import { computePointStreak } from './spectator-ribbon.logic';
import { getSpectatorChipTooltip } from './spectator-chip-tooltip.logic';

interface SpectatorRibbonInspectProps {
  point: SpectatorPoint | null;
  allPoints: readonly SpectatorPoint[];
  side1Initials: string;
  side2Initials: string;
  showLegendTooltips?: boolean;
}

export function SpectatorRibbonInspect({
  point,
  allPoints,
  side1Initials,
  side2Initials,
  showLegendTooltips = true,
}: SpectatorRibbonInspectProps) {
  if (!point) {
    return (
      <p className="mt-2 rounded-lg border border-telemetry-border/15 bg-telemetry-base/40 px-3 py-2 text-center font-sans text-[11px] text-telemetry-text-muted">
        Toque ou passe o mouse em um ponto para inspecionar os detalhes.
      </p>
    );
  }

  const chips = buildSpectatorDetailChips(point);
  const winnerLabel = point.winnerSide === 'side1' ? side1Initials : side2Initials;
  const serverLabel = point.serverSide === 'side1' ? side1Initials : point.serverSide === 'side2' ? side2Initials : null;
  const serveNum = point.details?.isSecondServe ? '2º saque' : '1º saque';
  const streak = computePointStreak(allPoints, point.seq);

  return (
    <div
      data-testid="ribbon-inspect-panel"
      className="mt-2 rounded-lg border border-telemetry-border/20 bg-telemetry-base/60 px-3 py-2 space-y-1.5"
    >
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 font-sans tabular-nums text-[11px]">
        <span className="font-bold text-telemetry-volt">{`Ponto #${point.seq}`}</span>
        <span className="text-telemetry-text-muted">{`· S${point.setNumber} · G${point.gameNumber}${point.scoreAfter ? ` · ${point.scoreAfter}` : ''}`}</span>
        <span className="text-telemetry-text-primary font-semibold">{`· Ponto de ${winnerLabel}`}</span>
        {streak >= 2 && (
          <span className="rounded bg-telemetry-elevated px-1.5 py-0.5 text-[10px] text-telemetry-text-muted">
            {`${streak}º seguido`}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {serverLabel && (
          <span className="mr-1 font-sans text-[10px] text-telemetry-text-muted">
            {`Sacador: ${serverLabel} (${serveNum})`}
          </span>
        )}
        {chips.map((c, i) => (
          <Tooltip key={`${c.text}-${i}`} content={showLegendTooltips ? getSpectatorChipTooltip(c.text) : ''}>
            <span
              className={`inline-flex items-center rounded border px-1.5 py-0.5 font-sans text-[10px] font-medium leading-none ${badgeClass(c.tone)}`}
            >
              {c.text}
            </span>
          </Tooltip>
        ))}
      </div>
    </div>
  );
}
