import type { AdvancedMatchStats } from '@/core/report/compute-stats';
import type { ComparativeBarData } from './advanced-stats-set-lens-bars';
import { computeAggressivenessValues } from './radar-axes-builder.logic';

function calcConsistency(unforced: number, winners: number, forced: number): number {
  const total = winners + forced + unforced || 1;
  return Math.max(0, Math.min(100, 100 - (unforced / total) * 100));
}

function fmtPctOrDash(v: number | null | undefined): string {
  if (v == null) return '—';
  return `${v.toFixed(1)}%`;
}

export function buildComparativeAxisBars(fs: AdvancedMatchStats): ComparativeBarData[] {
  const s1 = fs.serve.player1;
  const s2 = fs.serve.player2;
  const r1 = fs.returnStats.player1;
  const r2 = fs.returnStats.player2;
  const sh1 = fs.shots.player1;
  const sh2 = fs.shots.player2;
  const aggr = computeAggressivenessValues(fs);

  const rows: ComparativeBarData[] = [
    { label: '1º Saque em Quadra', p1Val: `${s1.firstServePct.toFixed(1)}%`, p2Val: `${s2.firstServePct.toFixed(1)}%`, p1Num: s1.firstServePct, p2Num: s2.firstServePct },
    { label: 'Efic. 1º Saque', p1Val: `${s1.firstServePointsWonPct.toFixed(1)}%`, p2Val: `${s2.firstServePointsWonPct.toFixed(1)}%`, p1Num: s1.firstServePointsWonPct, p2Num: s2.firstServePointsWonPct },
    { label: '2º Saque em Quadra', p1Val: `${(s1.secondServePct ?? 0).toFixed(1)}%`, p2Val: `${(s2.secondServePct ?? 0).toFixed(1)}%`, p1Num: s1.secondServePct ?? 0, p2Num: s2.secondServePct ?? 0 },
    { label: 'Efic. 2º Saque', p1Val: `${s1.secondServePointsWonPct.toFixed(1)}%`, p2Val: `${s2.secondServePointsWonPct.toFixed(1)}%`, p1Num: s1.secondServePointsWonPct, p2Num: s2.secondServePointsWonPct },
  ];

  if (aggr.p1Pct !== null || aggr.p2Pct !== null) {
    rows.push({
      label: 'Agressividade',
      p1Val: fmtPctOrDash(aggr.p1Pct),
      p2Val: fmtPctOrDash(aggr.p2Pct),
      p1Num: aggr.p1Pct ?? 0,
      p2Num: aggr.p2Pct ?? 0,
    });
  }

  const c1 = calcConsistency(sh1.unforcedErrors, sh1.winners, sh1.forcedErrors);
  const c2 = calcConsistency(sh2.unforcedErrors, sh2.winners, sh2.forcedErrors);

  rows.push(
    { label: 'Consistência', p1Val: `${c1.toFixed(1)}%`, p2Val: `${c2.toFixed(1)}%`, p1Num: c1, p2Num: c2 },
    { label: 'Dev. 1º Saque', p1Val: `${r1.firstServeReturnPointsWonPct.toFixed(1)}%`, p2Val: `${r2.firstServeReturnPointsWonPct.toFixed(1)}%`, p1Num: r1.firstServeReturnPointsWonPct, p2Num: r2.firstServeReturnPointsWonPct },
    { label: 'Dev. 2º Saque', p1Val: `${r1.secondServeReturnPointsWonPct.toFixed(1)}%`, p2Val: `${r2.secondServeReturnPointsWonPct.toFixed(1)}%`, p1Num: r1.secondServeReturnPointsWonPct, p2Num: r2.secondServeReturnPointsWonPct },
  );

  if (s1.resiliencePct != null || s2.resiliencePct != null) {
    rows.push({
      label: 'Resiliência',
      p1Val: fmtPctOrDash(s1.resiliencePct),
      p2Val: fmtPctOrDash(s2.resiliencePct),
      p1Num: s1.resiliencePct ?? 0,
      p2Num: s2.resiliencePct ?? 0,
    });
  }

  rows.push({
    label: 'Pts por EF do Adversário',
    p1Val: String(sh2.forcedErrors),
    p2Val: String(sh1.forcedErrors),
    p1Num: sh2.forcedErrors,
    p2Num: sh1.forcedErrors,
  });

  return rows;
}
