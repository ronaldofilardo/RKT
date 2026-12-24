'use client';

import React from 'react';
import { describeSpectatorPoint, type SpectatorPoint } from '@/core/spectate';
import { Tooltip } from '@/components/ui/tooltip';
import { buildSpectatorDetailChips } from './spectator-point-detail.logic';
import { badgeClass } from './spectator-timeline-badge.logic';
import { getSpectatorChipTooltip } from './spectator-chip-tooltip.logic';

const OPPONENT_FAULT_TYPES = new Set(['DOUBLE_FAULT', 'FAULT_SECOND', 'UNFORCED_ERROR', 'FORCED_ERROR']);

function buildPointFallbackText(type: string): string {
  const base = describeSpectatorPoint(type);
  return OPPONENT_FAULT_TYPES.has(type) ? `${base} do adv.` : base;
}

export function SpectatorTimelineRow({
  point,
  showGame,
  showLegendTooltips = true,
}: {
  point: SpectatorPoint;
  showGame: boolean;
  showLegendTooltips?: boolean;
}) {
  const isSide1 = point.winnerSide === 'side1';
  const isServeChip = point.type === 'ACE' || point.type === 'DOUBLE_FAULT' || point.type === 'FAULT_SECOND';
  const chips = buildSpectatorDetailChips(point);
  const centerLabel = showGame
    ? `G${point.gameNumber}${point.scoreAfter ? ` · ${point.scoreAfter}` : ''}`
    : (point.scoreAfter || '–');

  const content = (
    <div className={`flex flex-col gap-1 ${isSide1 ? 'items-end text-right' : 'items-start text-left'}`}>
      <div className={`flex flex-wrap items-center gap-1 ${isSide1 ? 'justify-end' : 'justify-start'}`}>
        {chips.length > 0 ? (
          chips.map((c, i) => (
            <Tooltip
              key={`${c.text}-${i}`}
              content={showLegendTooltips ? getSpectatorChipTooltip(c.text) : ''}
              align={isSide1 ? 'end' : 'start'}
            >
              <span
                className={`inline-flex items-center rounded border px-1.5 py-0.5 font-sans tabular-nums text-[10px] font-medium leading-none ${badgeClass(c.tone)}`}
                data-testid={i === 0 ? 'point-detail-chip' : undefined}
              >
                {c.text}
              </span>
            </Tooltip>
          ))
        ) : (
          !isServeChip && (
            <span className="font-sans text-xs text-telemetry-text-primary">
              {buildPointFallbackText(point.type)}
            </span>
          )
        )}
        <span
          className={`text-[11px] font-bold leading-none ${isSide1 ? 'text-telemetry-text-primary' : 'text-telemetry-volt'}`}
          aria-label="Vencedor do ponto"
        >
          ✓
        </span>
      </div>
    </div>
  );

  return (
    <div className="tab-pane-enter grid grid-cols-[1fr_auto_1fr] items-center gap-2 py-2">
      <div className="min-w-0" data-testid={chips.length > 0 && isSide1 ? 'point-detail-chips' : undefined}>
        {isSide1 ? content : null}
      </div>
      <span
        className={`w-[88px] shrink-0 whitespace-nowrap text-center font-sans tabular-nums text-xs ${
          showGame ? 'font-semibold text-telemetry-text-primary' : 'text-telemetry-text-muted'
        }`}
      >
        {centerLabel}
      </span>
      <div className="min-w-0" data-testid={chips.length > 0 && !isSide1 ? 'point-detail-chips' : undefined}>
        {!isSide1 ? content : null}
      </div>
    </div>
  );
}
