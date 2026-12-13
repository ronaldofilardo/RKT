import type { AdvancedMatchStats } from '@/core/report/compute-stats';

export interface CanonicalRadarAxis {
  label: string;
  sublabel: string;
  p1Value: number;
  p2Value: number;
}

export interface RadarBarItem {
  label: string;
  p1Value: number | null;
  p2Value: number | null;
  format: 'pct' | 'number';
}

const MIN_AGGR_SAMPLE = 10;

function calcConsistency(unforced: number, winners: number, forced: number): number {
  const total = winners + forced + unforced || 1;
  return Math.max(0, Math.min(100, 100 - (unforced / total) * 100));
}

export function computeAggressivenessValues(stats: AdvancedMatchStats) {
  const { serve, shots } = stats;
  const d1 = shots.player1.winners + serve.player1.aces + shots.player1.unforcedErrors;
  const d2 = shots.player2.winners + serve.player2.aces + shots.player2.unforcedErrors;
  const p1Pct = d1 >= MIN_AGGR_SAMPLE ? Math.min(100, ((shots.player1.winners + serve.player1.aces) / d1) * 100) : null;
  const p2Pct = d2 >= MIN_AGGR_SAMPLE ? Math.min(100, ((shots.player2.winners + serve.player2.aces) / d2) * 100) : null;
  return { p1Pct, p2Pct };
}

export function computeCanonicalRadarAxes(stats: AdvancedMatchStats): CanonicalRadarAxis[] {
  const { serve, returnStats, shots } = stats;
  const s1 = serve.player1;
  const s2 = serve.player2;
  const r1 = returnStats.player1;
  const r2 = returnStats.player2;
  const aggr = computeAggressivenessValues(stats);

  const axes: CanonicalRadarAxis[] = [
    { label: '1º Saque', sublabel: '% em quadra', p1Value: Math.min(100, s1.firstServePct), p2Value: Math.min(100, s2.firstServePct) },
    { label: 'Efic. 1º Saque', sublabel: '% pts 1º S', p1Value: Math.min(100, s1.firstServePointsWonPct), p2Value: Math.min(100, s2.firstServePointsWonPct) },
    { label: '2º Saque', sublabel: '% em quadra', p1Value: Math.min(100, s1.secondServePct ?? 0), p2Value: Math.min(100, s2.secondServePct ?? 0) },
    { label: 'Efic. 2º Saque', sublabel: '% pts 2º S', p1Value: Math.min(100, s1.secondServePointsWonPct), p2Value: Math.min(100, s2.secondServePointsWonPct) },
  ];

  if (aggr.p1Pct !== null && aggr.p2Pct !== null) {
    axes.push({ label: 'Agressividade', sublabel: '(W+A)/(W+A+ENF)', p1Value: aggr.p1Pct, p2Value: aggr.p2Pct });
  }

  axes.push(
    { label: 'Consistência', sublabel: '% sem ENF', p1Value: calcConsistency(shots.player1.unforcedErrors, shots.player1.winners, shots.player1.forcedErrors), p2Value: calcConsistency(shots.player2.unforcedErrors, shots.player2.winners, shots.player2.forcedErrors) },
    { label: 'Dev. 1º Saque', sublabel: '% pts dev 1º S', p1Value: Math.min(100, r1.firstServeReturnPointsWonPct), p2Value: Math.min(100, r2.firstServeReturnPointsWonPct) },
    { label: 'Dev. 2º Saque', sublabel: '% pts dev 2º S', p1Value: Math.min(100, r1.secondServeReturnPointsWonPct), p2Value: Math.min(100, r2.secondServeReturnPointsWonPct) },
  );

  if (s1.resiliencePct != null && s2.resiliencePct != null) {
    axes.push({ label: 'Resiliência', sublabel: 'BP + Game Balls', p1Value: Math.min(100, s1.resiliencePct), p2Value: Math.min(100, s2.resiliencePct) });
  }
  return axes;
}

export function buildRadarScoreBarRows(stats: AdvancedMatchStats): RadarBarItem[] {
  const { serve, returnStats, shots } = stats;
  const s1 = serve.player1;
  const s2 = serve.player2;
  const aggr = computeAggressivenessValues(stats);
  const rows: RadarBarItem[] = [
    { label: '1º Saque', p1Value: Math.min(100, s1.firstServePct), p2Value: Math.min(100, s2.firstServePct), format: 'pct' },
    { label: 'Efic. 1º Saque', p1Value: Math.min(100, s1.firstServePointsWonPct), p2Value: Math.min(100, s2.firstServePointsWonPct), format: 'pct' },
    { label: '2º Saque', p1Value: Math.min(100, s1.secondServePct ?? 0), p2Value: Math.min(100, s2.secondServePct ?? 0), format: 'pct' },
    { label: 'Efic. 2º Saque', p1Value: Math.min(100, s1.secondServePointsWonPct), p2Value: Math.min(100, s2.secondServePointsWonPct), format: 'pct' },
  ];
  if (aggr.p1Pct !== null || aggr.p2Pct !== null) {
    rows.push({ label: 'Agressividade', p1Value: aggr.p1Pct, p2Value: aggr.p2Pct, format: 'pct' });
  }
  rows.push(
    { label: 'Consistência', p1Value: calcConsistency(shots.player1.unforcedErrors, shots.player1.winners, shots.player1.forcedErrors), p2Value: calcConsistency(shots.player2.unforcedErrors, shots.player2.winners, shots.player2.forcedErrors), format: 'pct' },
    { label: 'Dev. 1º Saque', p1Value: Math.min(100, returnStats.player1.firstServeReturnPointsWonPct), p2Value: Math.min(100, returnStats.player2.firstServeReturnPointsWonPct), format: 'pct' },
    { label: 'Dev. 2º Saque', p1Value: Math.min(100, returnStats.player1.secondServeReturnPointsWonPct), p2Value: Math.min(100, returnStats.player2.secondServeReturnPointsWonPct), format: 'pct' },
  );
  if (s1.resiliencePct != null || s2.resiliencePct != null) {
    rows.push({ label: 'Resiliência', p1Value: s1.resiliencePct ?? null, p2Value: s2.resiliencePct ?? null, format: 'pct' });
  }
  rows.push({ label: 'Pts por EF do Adversário', p1Value: shots.player2.forcedErrors, p2Value: shots.player1.forcedErrors, format: 'number' });
  return rows;
}
