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

function calcConsistency(unforced: number, winners: number, forced: number): number {
  const total = winners + forced + unforced || 1;
  return Math.max(0, Math.min(100, 100 - (unforced / total) * 100));
}

export function computeAggressivenessValues(stats: AdvancedMatchStats): { p1Pct: number; p2Pct: number } {
  const { serve, shots } = stats;
  const p1Raw = shots.player1.winners + serve.player1.aces + shots.player2.forcedErrors;
  const p2Raw = shots.player2.winners + serve.player2.aces + shots.player1.forcedErrors;
  const maxRaw = Math.max(p1Raw, p2Raw);
  if (maxRaw === 0) return { p1Pct: 0, p2Pct: 0 };
  return { p1Pct: (p1Raw / maxRaw) * 100, p2Pct: (p2Raw / maxRaw) * 100 };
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
    { label: '% pts 1º S', sublabel: '1º saque', p1Value: Math.min(100, s1.firstServePointsWonPct), p2Value: Math.min(100, s2.firstServePointsWonPct) },
    { label: '2º Saque', sublabel: '% em quadra', p1Value: Math.min(100, s1.secondServePct ?? 0), p2Value: Math.min(100, s2.secondServePct ?? 0) },
    { label: '% pts 2º S', sublabel: '2º saque', p1Value: Math.min(100, s1.secondServePointsWonPct), p2Value: Math.min(100, s2.secondServePointsWonPct) },
    { label: 'Agressividade', sublabel: 'W+A+EF adv (rel.)', p1Value: aggr.p1Pct, p2Value: aggr.p2Pct },
    { label: 'Consistência', sublabel: '% sem ENF', p1Value: calcConsistency(shots.player1.unforcedErrors, shots.player1.winners, shots.player1.forcedErrors), p2Value: calcConsistency(shots.player2.unforcedErrors, shots.player2.winners, shots.player2.forcedErrors) },
    { label: '% dev 1º S', sublabel: 'pts dev 1º S', p1Value: Math.min(100, r1.firstServeReturnPointsWonPct), p2Value: Math.min(100, r2.firstServeReturnPointsWonPct) },
    { label: '% dev 2º S', sublabel: 'pts dev 2º S', p1Value: Math.min(100, r1.secondServeReturnPointsWonPct), p2Value: Math.min(100, r2.secondServeReturnPointsWonPct) },
  ];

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
    { label: '% pontos ganhos com 1º saque', p1Value: Math.min(100, s1.firstServePointsWonPct), p2Value: Math.min(100, s2.firstServePointsWonPct), format: 'pct' },
    { label: '2º Saque', p1Value: Math.min(100, s1.secondServePct ?? 0), p2Value: Math.min(100, s2.secondServePct ?? 0), format: 'pct' },
    { label: '% pontos ganhos com 2º saque', p1Value: Math.min(100, s1.secondServePointsWonPct), p2Value: Math.min(100, s2.secondServePointsWonPct), format: 'pct' },
    { label: 'Agressividade', p1Value: aggr.p1Pct, p2Value: aggr.p2Pct, format: 'pct' },
    { label: 'Consistência', p1Value: calcConsistency(shots.player1.unforcedErrors, shots.player1.winners, shots.player1.forcedErrors), p2Value: calcConsistency(shots.player2.unforcedErrors, shots.player2.winners, shots.player2.forcedErrors), format: 'pct' },
    { label: '% pontos ganhos dev. 1º saque', p1Value: Math.min(100, returnStats.player1.firstServeReturnPointsWonPct), p2Value: Math.min(100, returnStats.player2.firstServeReturnPointsWonPct), format: 'pct' },
    { label: '% pontos ganhos dev. 2º saque', p1Value: Math.min(100, returnStats.player1.secondServeReturnPointsWonPct), p2Value: Math.min(100, returnStats.player2.secondServeReturnPointsWonPct), format: 'pct' },
  ];
  if (s1.resiliencePct != null || s2.resiliencePct != null) {
    rows.push({ label: 'Resiliência', p1Value: s1.resiliencePct ?? null, p2Value: s2.resiliencePct ?? null, format: 'pct' });
  }
  return rows;
}
