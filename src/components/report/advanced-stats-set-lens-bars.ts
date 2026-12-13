import type { AdvancedMatchStats, SetBreakdown } from '@/core/report/compute-stats';
import { buildComparativeAxisBars } from './set-lens-bars-axes.logic';

export interface ComparativeBarData {
  label: string;
  p1Val: string;
  p2Val: string;
  p1Num: number;
  p2Num: number;
  tone?: 'default' | 'error';
}

export function buildComparativeBars(
  sb: SetBreakdown,
  fs: AdvancedMatchStats | null,
): ComparativeBarData[] {
  const p1Unf = sb.p1UnforcedErrors ?? 0;
  const p2Unf = sb.p2UnforcedErrors ?? 0;
  const p1Forc = sb.p1ForcedErrors ?? 0;
  const p2Forc = sb.p2ForcedErrors ?? 0;
  const p1TotalErr = p1Unf + p1Forc;
  const p2TotalErr = p2Unf + p2Forc;

  const rows: ComparativeBarData[] = [
    { label: 'Games Ganhos', p1Val: String(sb.p1Games), p2Val: String(sb.p2Games), p1Num: sb.p1Games, p2Num: sb.p2Games },
    { label: 'Pontos Totais', p1Val: String(sb.p1Points), p2Val: String(sb.p2Points), p1Num: sb.p1Points, p2Num: sb.p2Points },
    { label: 'Winners', p1Val: String(sb.p1Winners), p2Val: String(sb.p2Winners), p1Num: sb.p1Winners, p2Num: sb.p2Winners },
    { label: 'Erros Não Forçados (ENF)', p1Val: String(p1Unf), p2Val: String(p2Unf), p1Num: p1Unf, p2Num: p2Unf, tone: 'error' },
    { label: 'Erros Forçados (EF)', p1Val: String(p1Forc), p2Val: String(p2Forc), p1Num: p1Forc, p2Num: p2Forc },
    { label: 'Total de Erros (ENF + EF)', p1Val: String(p1TotalErr), p2Val: String(p2TotalErr), p1Num: p1TotalErr, p2Num: p2TotalErr, tone: 'error' },
    { label: 'Aces', p1Val: String(sb.p1Aces), p2Val: String(sb.p2Aces), p1Num: sb.p1Aces, p2Num: sb.p2Aces },
  ];

  if (fs) {
    rows.push(...buildComparativeAxisBars(fs));
  }

  return rows;
}
