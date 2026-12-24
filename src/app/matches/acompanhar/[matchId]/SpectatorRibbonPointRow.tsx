'use client';

import React from 'react';
import type { SpectatorPoint } from '@/core/spectate';
import { Tooltip } from '@/components/ui/tooltip';
import { beadClasses, resolveSpectatorBeadLabel } from './spectator-ribbon.logic';
import { getSpectatorChipTooltip } from './spectator-chip-tooltip.logic';

interface SpectatorRibbonPointRowProps {
  point: SpectatorPoint;
  side1Initials: string;
  side2Initials: string;
  showGame: boolean;
  isGameBreak: boolean;
  closeLabel: string | null;
  showLegendTooltips: boolean;
  isSelected: boolean;
  onSelectSeq: (seq: number) => void;
}

export function SpectatorRibbonPointRow({
  point: p,
  side1Initials,
  side2Initials,
  showGame,
  isGameBreak,
  closeLabel,
  showLegendTooltips,
  isSelected,
  onSelectSeq,
}: SpectatorRibbonPointRowProps) {
  const isSide1 = p.winnerSide === 'side1';
  const winnerName = isSide1 ? side1Initials : side2Initials;
  const centerLabel = showGame ? `G${p.gameNumber}${p.scoreAfter ? ` · ${p.scoreAfter}` : ''}` : (p.scoreAfter || '–');
  const beadLabel = resolveSpectatorBeadLabel(p.type);
  const bead = (
    <Tooltip content={showLegendTooltips ? getSpectatorChipTooltip(beadLabel) : ''} align={isSide1 ? 'end' : 'start'}>
      <button
        type="button"
        onClick={() => onSelectSeq(p.seq)}
        onMouseEnter={() => onSelectSeq(p.seq)}
        aria-label={`Ponto ${p.seq}: ${winnerName}`}
        className={beadClasses(isSide1, Boolean(p.isBreakPoint), isSelected)}
      >
        {beadLabel}
      </button>
    </Tooltip>
  );

  return (
    <React.Fragment>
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
}
