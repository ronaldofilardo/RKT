import type { AdvancedStatsSectionProps } from './advanced-stats-primitives';
import { computeCanonicalRadarAxes } from './radar-axes-builder.logic';

export function tailwindClassToHex(cls: string): string {
  if (cls.includes('telemetry-volt')) return '#CCFF00';
  if (cls.includes('emerald-800')) return '#065f46';
  return '#F8FAFC';
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export interface RadarAxis {
  label: string;
  sublabel?: string;
  p1Value: number;
  p2Value: number;
}

export function computeAxes(stats: AdvancedStatsSectionProps['stats']): RadarAxis[] {
  return computeCanonicalRadarAxes(stats);
}
