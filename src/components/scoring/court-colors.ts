/** Tokens de cor de quadra (fonte única — D7: mesma cor dos botões de /match/new). */
export const COURT_COLORS: Record<string, { bg: string }> = {
  CLAY: { bg: 'rgb(var(--telemetry-court-clay))' },
  GRASS: { bg: 'rgb(var(--telemetry-court-grass))' },
  HARD: { bg: 'rgb(var(--telemetry-court-hard))' },
  default: { bg: 'rgb(var(--telemetry-court-clay))' },
};

const COURT_FALLBACKS: Record<string, string> = {
  CLAY: 'rgb(196, 98, 58)',
  GRASS: 'rgb(46, 125, 50)',
  HARD: 'rgb(42, 92, 138)',
};

export function courtBg(courtType?: string | null): string {
  const key = courtType?.toUpperCase() ?? '';
  return COURT_COLORS[key]?.bg ?? COURT_COLORS.default.bg;
}

export function courtFallbackColor(courtType?: string | null): string {
  const key = courtType?.toUpperCase() ?? '';
  return COURT_FALLBACKS[key] ?? COURT_FALLBACKS.CLAY;
}

/** Resolve CSS custom properties (`rgb(var(--...))`) para uso direto no Canvas 2D. */
export function resolveCanvasColor(el: HTMLElement | null, cssColor: string, fallback: string): string {
  const match = cssColor.match(/var\((--[^)]+)\)/);
  if (!match || !el || typeof getComputedStyle !== 'function') return fallback;
  const raw = getComputedStyle(el).getPropertyValue(match[1]).trim();
  if (!raw) return fallback;
  const rgb = raw.includes(',') ? raw : raw.split(/\s+/).join(', ');
  return `rgb(${rgb})`;
}
