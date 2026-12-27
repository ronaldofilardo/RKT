import type { ContrastTestCase } from './contrastWcagTestKit';

// ===== LIGHT THEME (Warm Court Ground: #F2EFE9, Card: #FFFFFF, Elevated: #EBE7DF) =====
export const lightThemeCases: ContrastTestCase[] = [
  {
    name: 'Light: telemetry-score-main on telemetry-elevated',
    foreground: '#0F172A',
    background: '#EBE7DF',
    minRatio: 7,
    description: 'Main score digits on elevated cells (AAA)',
  },
  {
    name: 'Light: telemetry-score-main on telemetry-card',
    foreground: '#0F172A',
    background: '#FFFFFF',
    minRatio: 7,
    description: 'Main score digits on card surface (AAA)',
  },
  {
    name: 'Light: telemetry-score-secondary on telemetry-elevated',
    foreground: '#334155',
    background: '#EBE7DF',
    minRatio: 7,
    description: 'Past set scores on elevated cells (AAA)',
  },
  {
    name: 'Light: telemetry-score-secondary on telemetry-card',
    foreground: '#334155',
    background: '#FFFFFF',
    minRatio: 7,
    description: 'Past set scores on card surface (AAA)',
  },
  {
    name: 'Light: telemetry-score-accent on telemetry-elevated',
    foreground: '#0F5003',
    background: '#EBE7DF',
    minRatio: 7,
    description: 'Current game/live accent on elevated (AAA)',
  },
  {
    name: 'Light: telemetry-score-accent on telemetry-card',
    foreground: '#0F5003',
    background: '#FFFFFF',
    minRatio: 7,
    description: 'Current game/live accent on card (AAA)',
  },
  {
    name: 'Light: telemetry-text-primary on telemetry-base',
    foreground: '#0F172A',
    background: '#F2EFE9',
    minRatio: 7,
    description: 'Primary text on warm court ground (AAA)',
  },
  {
    name: 'Light: telemetry-text-muted on telemetry-elevated',
    foreground: '#334155',
    background: '#EBE7DF',
    minRatio: 7,
    description: 'Muted text on elevated (AAA target)',
  },
];

// ===== DARK THEME (Base: #0A0F1D, Card: #111827, Elevated: #1E293B) =====
export const darkThemeCases: ContrastTestCase[] = [
  {
    name: 'Dark: telemetry-score-main on telemetry-elevated',
    foreground: '#F8FAFC',
    background: '#1E293B',
    minRatio: 7,
    description: 'Main score digits on dark elevated (AAA)',
  },
  {
    name: 'Dark: telemetry-score-main on telemetry-card',
    foreground: '#F8FAFC',
    background: '#111827',
    minRatio: 7,
    description: 'Main score digits on dark card (AAA)',
  },
  {
    name: 'Dark: telemetry-score-secondary on telemetry-elevated',
    foreground: '#CBD5E1',
    background: '#1E293B',
    minRatio: 7,
    description: 'Past set scores on dark elevated (AAA)',
  },
  {
    name: 'Dark: telemetry-score-secondary on telemetry-card',
    foreground: '#CBD5E1',
    background: '#111827',
    minRatio: 7,
    description: 'Past set scores on dark card (AAA)',
  },
  {
    name: 'Dark: telemetry-volt on telemetry-elevated',
    foreground: '#CCFF00',
    background: '#1E293B',
    minRatio: 7,
    description: 'Volt accent on dark elevated (AAA)',
  },
  {
    name: 'Dark: telemetry-volt on telemetry-card',
    foreground: '#CCFF00',
    background: '#111827',
    minRatio: 7,
    description: 'Volt accent on dark card (AAA)',
  },
];
