'use client';

import { useEffect, useRef } from 'react';
import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';
import { courtBg, courtFallbackColor, resolveCanvasColor } from '@/components/scoring/court-colors';
import { COURT_GEOMETRY } from '@/components/scoring/court-geometry';
import { CourtNetBand } from '@/components/scoring/CourtNetBand';

const { viewW, viewH, courtX, courtW, courtRight, netY, baselineY, singlesL, singlesR, serviceY, centerX, centerMarkLen } = COURT_GEOMETRY;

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

    const bg = resolveCanvasColor(canvas, courtBg(courtType), courtFallbackColor(courtType));
    const volt = resolveCanvasColor(canvas, 'rgb(var(--telemetry-volt))', 'rgb(204, 255, 0)');
    ctx.clearRect(0, 0, viewW, viewH);
    ctx.save();
    ctx.translate(viewW, viewH);
    ctx.rotate(Math.PI);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 0, viewW, viewH);
    ctx.fillStyle = bg;
    ctx.fillRect(courtX, netY, courtW, baselineY - netY);

    ctx.globalCompositeOperation = 'lighter';
    for (const s of spots) {
      const cx = (s.x / 100) * viewW;
      const cy = (s.y / 100) * viewH;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 48);
      grad.addColorStop(0, 'rgba(255,70,70,0.55)');
      grad.addColorStop(0.45, 'rgba(255,170,0,0.28)');
      grad.addColorStop(1, 'rgba(255,255,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    ctx.strokeRect(courtX, netY, courtW, baselineY - netY);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(courtX, netY);
    ctx.lineTo(courtRight, netY);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(singlesL, serviceY);
    ctx.lineTo(singlesR, serviceY);
    ctx.moveTo(centerX, netY);
    ctx.lineTo(centerX, serviceY);
    ctx.moveTo(singlesL, netY);
    ctx.lineTo(singlesL, baselineY);
    ctx.moveTo(singlesR, netY);
    ctx.lineTo(singlesR, baselineY);
    ctx.moveTo(centerX, baselineY - centerMarkLen);
    ctx.lineTo(centerX, baselineY);
    ctx.stroke();

    for (const s of spots) {
      ctx.beginPath();
      ctx.arc((s.x / 100) * viewW, (s.y / 100) * viewH, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = volt;
      ctx.stroke();
    }
    ctx.restore();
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
