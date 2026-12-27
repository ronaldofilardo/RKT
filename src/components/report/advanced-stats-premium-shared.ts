import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { AdvancedStatsSectionProps } from './advanced-stats-primitives';

// ---------------------------------------------------------------------------
// Props comuns para os componentes premium
// ---------------------------------------------------------------------------
export interface PremiumVisualProps extends AdvancedStatsSectionProps {
  report?: ReportData;
}

// ---------------------------------------------------------------------------
// Helpers de cor para SVGs e barras (theme-aware, sem fallback enviesado)
// ---------------------------------------------------------------------------
export type ResolvedTheme = 'light' | 'dark';

export interface ResolvedPlayerPairHex {
  p1Hex: string;
  p2Hex: string;
  p1Highlighted: boolean;
  p2Highlighted: boolean;
}

const THEME_PALETTES: Record<ResolvedTheme, { highlight: string; neutral: string }> = {
  dark: { highlight: '#CCFF00', neutral: '#F8FAFC' },
  light: { highlight: '#0F5003', neutral: '#475569' },
};

export function isHighlightedPlayerClass(cls: string): boolean {
  return cls.includes('telemetry-volt') || cls.includes('emerald-800');
}

export function resolvePlayerPairHex(
  p1Class: string,
  p2Class: string,
  resolvedTheme: ResolvedTheme = 'dark',
): ResolvedPlayerPairHex {
  const palette = THEME_PALETTES[resolvedTheme];
  const p1Highlighted = isHighlightedPlayerClass(p1Class);
  const p2Highlighted = isHighlightedPlayerClass(p2Class);
  return {
    p1Hex: p1Highlighted ? palette.highlight : palette.neutral,
    p2Hex: p2Highlighted ? palette.highlight : palette.neutral,
    p1Highlighted,
    p2Highlighted,
  };
}

export function tailwindClassToHex(
  cls: string,
  fallback?: string,
  resolvedTheme: ResolvedTheme = 'dark',
): string {
  const palette = THEME_PALETTES[resolvedTheme];
  if (isHighlightedPlayerClass(cls)) return palette.highlight;
  return fallback ?? palette.neutral;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.slice(0, 2), 16);
  const g = parseInt(cleanHex.slice(2, 4), 16);
  const b = parseInt(cleanHex.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
