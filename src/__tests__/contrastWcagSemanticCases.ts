import type { ContrastTestCase } from './contrastWcagTestKit';

// Winner cell backgrounds and semantic tokens / badges
export const semanticCases: ContrastTestCase[] = [
  {
    name: 'Dark: telemetry-score-main on telemetry-score-winner-bg',
    foreground: '#F8FAFC',
    background: '#19375F',
    minRatio: 7,
    description: 'Winner cell score text on dark blue background (AAA)',
  },
  {
    name: 'Light: telemetry-score-main on telemetry-score-winner-bg',
    foreground: '#0F172A',
    background: '#93C5FD',
    minRatio: 7,
    description: 'Winner cell score text on light blue background (AAA)',
  },
  {
    name: 'Light: telemetry-blue on telemetry-card and white on telemetry-blue',
    foreground: '#1D4ED8',
    background: '#FFFFFF',
    minRatio: 4.5,
    description: 'Primary blue on white card and white text on blue button (AA)',
  },
  {
    name: 'Light: telemetry-blue-light on telemetry-base',
    foreground: '#1E40AF',
    background: '#F2EFE9',
    minRatio: 7,
    description: 'High contrast blue text on warm ground (AAA)',
  },
  {
    name: 'Light: telemetry-blue badge on 20% bg',
    foreground: '#1D4ED8',
    background: '#D2DCF7',
    minRatio: 4.5,
    description: 'Blue badge on 20% bg (AA)',
  },
  {
    name: 'Light: telemetry-orange badge on 20% bg',
    foreground: '#9A3412',
    background: '#EBD6D0',
    minRatio: 4.5,
    description: 'Orange badge on 20% bg (AA)',
  },
  {
    name: 'Light: telemetry-orange-light on telemetry-card',
    foreground: '#7C2D12',
    background: '#FFFFFF',
    minRatio: 7,
    description: 'Deep clay orange on white card (AAA)',
  },
  {
    name: 'Light: telemetry-alert badge on 20% bg',
    foreground: '#92400E',
    background: '#E9D9CF',
    minRatio: 4.5,
    description: 'Alert badge on 20% bg (AA)',
  },
  {
    name: 'Light: telemetry-alert-light on telemetry-card',
    foreground: '#78350F',
    background: '#FFFFFF',
    minRatio: 7,
    description: 'Deep amber alert on white card (AAA)',
  },
  {
    name: 'Light: telemetry-error badge on 20% bg',
    foreground: '#B91C1C',
    background: '#F1D2D2',
    minRatio: 4.5,
    description: 'Error badge on 20% bg (AA)',
  },
  {
    name: 'Light: telemetry-purple badge on 20% bg',
    foreground: '#7E22CE',
    background: '#E5D3F5',
    minRatio: 4.5,
    description: 'Purple badge on 20% bg (AA)',
  },
  {
    name: 'Dark: telemetry-purple badge on 20% bg',
    foreground: '#C084FC',
    background: '#342E52',
    minRatio: 4.5,
    description: 'Dark purple badge on 20% bg (AA)',
  },
];

// Court badge tests (Pilar 3 — pill real, TD-066 resíduo 3)
// Light: 12% sobre #FFFFFF (OKLCH L=0.35); Dark: 20% sobre #111827
export const courtBadgeCases: ContrastTestCase[] = [
  { name: 'Light: Court Clay badge text on badge background', foreground: '#701100', background: '#F8ECE7', minRatio: 4.5, description: 'Clay court badge text on light background (AA)' },
  { name: 'Light: Court Grass badge text on badge background', foreground: '#004C00', background: '#E6F1E8', minRatio: 4.5, description: 'Grass court badge text on light background (AA)' },
  { name: 'Light: Court Hard badge text on badge background', foreground: '#0A3C68', background: '#E4EAEF', minRatio: 4.5, description: 'Hard court badge text on light background (AA)' },
  { name: 'Dark: Court Clay badge text on badge background', foreground: '#D08161', background: '#35272B', minRatio: 4.5, description: 'Clay court badge text on dark background (AA)' },
  { name: 'Dark: Court Grass badge text on badge background', foreground: '#62A76E', background: '#172F2C', minRatio: 4.5, description: 'Grass court badge text on dark background (AA)' },
  { name: 'Dark: Court Hard badge text on badge background', foreground: '#7894B0', background: '#142338', minRatio: 4.5, description: 'Hard court badge text on dark background (AA)' },
];
