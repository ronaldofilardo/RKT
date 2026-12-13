import type { AdvancedMatchStats } from '@/core/report/compute-stats';
import { computeCanonicalRadarAxes } from './radar-axes-builder.logic';

export interface RadarAxisData {
  label: string;
  sublabel: string;
  p1: number;
  p2: number;
}

export function computeSetRadarAxes(setStats: AdvancedMatchStats): RadarAxisData[] {
  return computeCanonicalRadarAxes(setStats).map((axis) => ({
    label: axis.label,
    sublabel: axis.sublabel,
    p1: axis.p1Value,
    p2: axis.p2Value,
  }));
}
