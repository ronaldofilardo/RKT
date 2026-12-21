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
    <div className="w-full max-w-[220px] rounded-lg border border-white/25 overflow-hidden">
      <canvas
        ref={canvasRef} width={viewW} height={viewH} role="img"
        aria-label={`Heatmap de quiques${subject} (${spots.length} marcações)`}
        className="block w-full h-auto"
      />
      <CourtNetBand bg={courtBg(courtType)} />
    </div>
  );
}
