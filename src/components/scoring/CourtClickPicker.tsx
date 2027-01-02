'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CourtZone } from '@/core/scoring/rally.types';
import type { AllowedCourtArea } from '@/core/scoring/court-allowed-zone.types';
import { validateCourtClick } from '@/core/scoring/court-allowed-zone.logic';
import { courtBg } from './court-colors';
import { COURT_GEOMETRY } from './court-geometry';
import { CourtNetBand } from './CourtNetBand';
import { CourtAllowedAreaOverlay } from './CourtAllowedAreaOverlay';

const {
  viewW, viewH, courtX, courtW, courtRight, netY, baselineY,
  singlesL, singlesR, serviceY, centerX, centerMarkLen,
} = COURT_GEOMETRY;

interface CourtClickPickerProps {
  courtType: string | null;
  side: 'server' | 'receiver';
  selected: CourtZone | null;
  onChange: (zone: CourtZone) => void;
  sideBadge?: string;
  allowedArea?: AllowedCourtArea;
  onBlockedClick?: (reason: string) => void;
}

const pct = (v: number) => Math.min(100, Math.max(0, Math.round(v * 10) / 10));

export function CourtClickPicker({
  courtType, side, selected, onChange, sideBadge, allowedArea, onBlockedClick,
}: CourtClickPickerProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [flashBlocked, setFlashBlocked] = useState(false);

  useEffect(() => {
    if (!flashBlocked) return;
    const t = window.setTimeout(() => setFlashBlocked(false), 350);
    return () => window.clearTimeout(t);
  }, [flashBlocked]);

  const handleClick = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      const r = svgRef.current?.getBoundingClientRect();
      if (!r || r.width === 0 || r.height === 0) return;
      const x = pct(100 - ((e.clientX - r.left) / r.width) * 100);
      const y = pct(100 - ((e.clientY - r.top) / r.height) * 100);
      const result = validateCourtClick(x, y, allowedArea);
      if (!result.valid) {
        setFlashBlocked(true);
        onBlockedClick?.(result.reason);
        return;
      }
      onChange({ x: result.x, y: result.y, side });
    },
    [allowedArea, onBlockedClick, onChange, side],
  );

  const marker = selected?.side === side ? selected : null;
  const cx = marker ? (marker.x / 100) * viewW : 0;
  const cy = marker ? (marker.y / 100) * viewH : 0;
  const bg = courtBg(courtType);

  return (
    <div className="relative w-full max-w-[220px] rounded-lg border border-telemetry-border/25 overflow-hidden select-none">
      {sideBadge && (
        <div aria-hidden="true" className="pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 z-20 max-w-[92%] truncate rounded-md bg-black/65 border border-telemetry-border/20 px-2 py-0.5 text-xs font-semibold text-white">
          {sideBadge}
        </div>
      )}
      <svg
        ref={svgRef} viewBox={`0 0 ${viewW} ${viewH}`} onClick={handleClick}
        role="button" tabIndex={0} aria-label="Quadra — toque onde a bola pousou"
        className="block w-full h-auto cursor-crosshair touch-manipulation"
      >
        <g transform={`rotate(180 ${viewW / 2} ${viewH / 2})`}>
          <rect x={0} y={0} width={viewW} height={viewH} fill={bg} />
          <rect x={0} y={0} width={viewW} height={viewH} fill="rgba(0,0,0,0.28)" />
          <rect x={courtX} y={netY} width={courtW} height={baselineY - netY} fill={bg} />
          <g stroke="rgba(255,255,255,0.9)" strokeWidth={3} fill="none">
            <rect x={courtX} y={netY} width={courtW} height={baselineY - netY} />
            <line x1={courtX} y1={netY} x2={courtRight} y2={netY} strokeWidth={5} />
            <line x1={singlesL} y1={serviceY} x2={singlesR} y2={serviceY} />
            <line x1={centerX} y1={netY} x2={centerX} y2={serviceY} />
            <line x1={singlesL} y1={netY} x2={singlesL} y2={baselineY} />
            <line x1={singlesR} y1={netY} x2={singlesR} y2={baselineY} />
            <line x1={centerX} y1={baselineY - centerMarkLen} x2={centerX} y2={baselineY} />
          </g>
          <CourtAllowedAreaOverlay allowedArea={allowedArea} flashBlocked={flashBlocked} />
          {marker && <circle cx={cx} cy={cy} r={9} fill="#fff" stroke="rgb(var(--telemetry-volt))" strokeWidth={3} />}
        </g>
      </svg>
      <CourtNetBand bg={bg} />
    </div>
  );
}
