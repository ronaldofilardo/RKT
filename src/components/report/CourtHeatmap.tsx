'use client';

import { useEffect, useRef } from 'react';
import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';
import { courtBg } from '@/components/scoring/court-colors';
import { COURT_GEOMETRY } from '@/components/scoring/court-geometry';
import { CourtNetBand } from '@/components/scoring/CourtNetBand';
import { drawCourtHeatmap } from './court-heatmap.logic';

const { viewW, viewH } = COURT_GEOMETRY;

interface CourtHeatmapProps {
  spots: HeatmapSpot[];
  courtType?: string | null;
  label?: string;
}

/**
 * Heatmap de piques em canvas puro (sem libs): cada marca vira um gradiente
 * radial acumulado em composite "lighter" — efeito KDE/sobreposição de blur.
 */
export function CourtHeatmap({ spots, courtType, label }: CourtHeatmapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawCourtHeatmap(canvas, ctx, spots, courtType);
  }, [spots, courtType]);

  const subject = label ? ` — ${label}` : '';
  return (
    <div className="relative w-full max-w-[220px] rounded-lg border border-telemetry-border/25 overflow-hidden">
      <canvas
        ref={canvasRef} width={viewW} height={viewH} role="img"
        aria-label={`Heatmap de quiques${subject} (${spots.length} ${spots.length === 1 ? 'marcação' : 'marcações'})`}
        className="block w-full h-auto"
      />
      <CourtNetBand bg={courtBg(courtType)} />
      <svg
        viewBox={`0 0 ${viewW} ${viewH}`}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 w-full h-auto z-20 overflow-visible"
      >
        <g transform={`rotate(180 ${viewW / 2} ${viewH / 2})`}>
          {spots.map((s, idx) => {
            const cx = (s.x / 100) * viewW;
            const cy = (s.y / 100) * viewH;
            if (s.courtScope === 'own') {
              const pts = `${cx},${cy - 7} ${cx + 7},${cy} ${cx},${cy + 7} ${cx - 7},${cy}`;
              return <polygon key={idx} points={pts} fill="#ffffff" stroke="#92400e" strokeWidth={2.2} />;
            }
            return <circle key={idx} cx={cx} cy={cy} r={5.5} fill="#ffffff" stroke="#0f172a" strokeWidth={2.2} />;
          })}
        </g>
      </svg>
    </div>
  );
}
