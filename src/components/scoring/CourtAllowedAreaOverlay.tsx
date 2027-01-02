'use client';

import { useId } from 'react';
import { COURT_GEOMETRY } from '@/core/scoring/court-geometry';
import type { AllowedCourtArea } from '@/core/scoring/court-allowed-zone.types';

const { viewW, viewH } = COURT_GEOMETRY;

interface CourtAllowedAreaOverlayProps {
  allowedArea?: AllowedCourtArea;
  flashBlocked?: boolean;
}

/**
 * Overlay SVG (espaço interno pré-rotação 180°) que hachura áreas proibidas
 * e destaca a zona permitida.
 */
export function CourtAllowedAreaOverlay({ allowedArea, flashBlocked = false }: CourtAllowedAreaOverlayProps) {
  const safeId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const hatchId = `court-hatch-${safeId}`;
  const maskId = `court-mask-${safeId}`;

  if (!allowedArea || allowedArea.shape.kind === 'any') return null;

  const { shape, tone } = allowedArea;
  const strokeColor = flashBlocked
    ? '#ef4444'
    : tone === 'alert' ? 'rgb(var(--telemetry-alert))' : 'rgb(var(--telemetry-volt))';
  const strokeW = flashBlocked ? 4.5 : 3;

  return (
    <g pointerEvents="none">
      <defs>
        <pattern id={hatchId} width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={10} height={10} fill="rgba(0,0,0,0.48)" />
          <line x1={0} y1={0} x2={0} y2={10} stroke="rgba(255,255,255,0.16)" strokeWidth={2.5} />
        </pattern>
        {shape.kind === 'rect' && (
          <mask id={maskId}>
            <rect x={0} y={0} width={viewW} height={viewH} fill="white" />
            <rect x={shape.x1} y={shape.y1} width={shape.x2 - shape.x1} height={shape.y2 - shape.y1} fill="black" />
          </mask>
        )}
      </defs>

      {shape.kind === 'rect' && (
        <>
          <rect x={0} y={0} width={viewW} height={viewH} fill={`url(#${hatchId})`} mask={`url(#${maskId})`} />
          <rect
            x={shape.x1} y={shape.y1} width={shape.x2 - shape.x1} height={shape.y2 - shape.y1}
            fill={flashBlocked ? 'rgba(239,68,68,0.16)' : 'none'} stroke={strokeColor} strokeWidth={strokeW}
          />
        </>
      )}

      {shape.kind === 'outside-rect' && (
        <rect
          x={shape.x1} y={shape.y1} width={shape.x2 - shape.x1} height={shape.y2 - shape.y1}
          fill={`url(#${hatchId})`} stroke={strokeColor} strokeWidth={strokeW} strokeDasharray="6 4"
        />
      )}
    </g>
  );
}
