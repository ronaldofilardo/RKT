import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';
import { courtBg, courtFallbackColor, resolveCanvasColor } from '@/components/scoring/court-colors';
import { COURT_GEOMETRY } from '@/components/scoring/court-geometry';

const { viewW, viewH, courtX, courtW, courtRight, netY, baselineY, singlesL, singlesR, serviceY, centerX, centerMarkLen } = COURT_GEOMETRY;

function toRgba(rgb: string, alpha: number): string {
  const match = rgb.match(/\d+/g);
  if (!match || match.length < 3) return `rgba(239,68,68,${alpha})`;
  return `rgba(${match[0]},${match[1]},${match[2]},${alpha})`;
}

export function drawCourtHeatmap(
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  spots: HeatmapSpot[],
  courtType?: string | null,
): void {
  const bg = resolveCanvasColor(canvas, courtBg(courtType), courtFallbackColor(courtType));
  const volt = resolveCanvasColor(canvas, 'rgb(var(--telemetry-volt))', 'rgb(204, 255, 0)');
  const alert = resolveCanvasColor(canvas, 'rgb(var(--telemetry-alert))', 'rgb(245, 158, 11)');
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
    if (s.courtScope === 'own') {
      grad.addColorStop(0, toRgba(alert, 0.35));
      grad.addColorStop(0.5, toRgba(alert, 0.16));
      grad.addColorStop(1, toRgba(alert, 0));
    } else {
      grad.addColorStop(0, 'rgba(255,70,70,0.55)');
      grad.addColorStop(0.45, 'rgba(255,170,0,0.28)');
      grad.addColorStop(1, 'rgba(255,255,0,0)');
    }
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
    const cx = (s.x / 100) * viewW;
    const cy = (s.y / 100) * viewH;
    ctx.beginPath();
    if (s.courtScope === 'own') {
      ctx.moveTo(cx, cy - 5); ctx.lineTo(cx + 5, cy); ctx.lineTo(cx, cy + 5); ctx.lineTo(cx - 5, cy); ctx.closePath();
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = alert; ctx.stroke();
    } else {
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = volt; ctx.stroke();
    }
  }
  ctx.restore();
}
