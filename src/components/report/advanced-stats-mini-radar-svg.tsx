import { hexWithAlpha } from './advanced-stats-premium-shared';
import type { RadarAxisData } from './advanced-stats-set-lens-axes';
import { MiniRadarDecor } from './advanced-stats-mini-radar-decor';

// Mini-Radar SVG Compacto (220x220)
export function MiniRadarSvg({
  axes, p1ColorHex, p2ColorHex, p1Highlighted = false, p2Highlighted = false, player1Name, player2Name,
}: {
  axes: RadarAxisData[];
  p1ColorHex: string;
  p2ColorHex: string;
  p1Highlighted?: boolean;
  p2Highlighted?: boolean;
  player1Name: string;
  player2Name: string;
}) {
  const SIZE = 220;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const R = 72;
  const numAxes = axes.length;

  const toPoints = (pick: (axis: RadarAxisData) => number) =>
    axes.map((axis, i) => {
      const angle = (Math.PI * 2 * i) / numAxes - Math.PI / 2;
      const r = (pick(axis) / 100) * R;
      return `${CX + r * Math.cos(angle)},${CY + r * Math.sin(angle)}`;
    }).join(' ');

  const layers = [
    { id: 'p1', points: toPoints((a) => a.p1), hex: p1ColorHex, active: p1Highlighted, otherActive: p2Highlighted },
    { id: 'p2', points: toPoints((a) => a.p2), hex: p2ColorHex, active: p2Highlighted, otherActive: p1Highlighted },
  ].sort((a, b) => Number(a.active) - Number(b.active));

  return (
    <div className="flex flex-col items-center w-full">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs mb-2 w-full">
        <span className="flex items-center gap-1.5 font-semibold min-w-0">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p1ColorHex }} />
          <span className="text-telemetry-text-primary truncate max-w-[160px] sm:max-w-[200px]">{player1Name}</span>
        </span>
        <span className="flex items-center gap-1.5 font-semibold min-w-0">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p2ColorHex }} />
          <span className="text-telemetry-text-primary truncate max-w-[160px] sm:max-w-[200px]">{player2Name}</span>
        </span>
      </div>

      <svg
        viewBox="-18 -10 256 240"
        className="w-full max-w-[260px] aspect-square select-none"
        role="img"
        aria-label="Mini-radar de desempenho do set"
      >
        <MiniRadarDecor axes={axes} numAxes={numAxes} cx={CX} cy={CY} r={R} />
        {layers.map((layer) => {
          const isMuted = !layer.active && layer.otherActive;
          return (
            <polygon
              key={layer.id}
              data-testid={`radar-polygon-${layer.id}`}
              points={layer.points}
              fill={hexWithAlpha(layer.hex, layer.active ? 0.26 : 0.16)}
              stroke={layer.hex}
              strokeWidth={layer.active ? 2.2 : 1.6}
              strokeDasharray={isMuted ? '4 3' : undefined}
              strokeLinejoin="round"
            />
          );
        })}
      </svg>
    </div>
  );
}
