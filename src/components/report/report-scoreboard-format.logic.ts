import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { AdvancedMatchStats } from '@/core/report/compute-stats';

const COURT_MAP: Record<string, string> = { CLAY: 'Saibro', GRASS: 'Grama', HARD: 'Rápida' };

export function extractHeaderMeta(report: ReportData, stats: AdvancedMatchStats) {
  const court = report.courtType ? (COURT_MAP[report.courtType.toUpperCase()] ?? report.courtType) : 'Não informado';
  return {
    mode: report.matchType === 'DOUBLES' ? 'Duplas' : 'Simples',
    event: report.tournamentName || report.clubName || 'Partida Avulsa',
    categoryRound: [report.category, report.round].filter(Boolean).join(' • '),
    court,
    totalMin: stats.durations?.totalDurationMinutes ?? 0,
    effectiveMin: stats.durations?.effectiveDurationMinutes ?? 0,
    secPerPoint: stats.durations?.effectiveSecondsPerPoint ?? 0,
    weather: [
      report.temperature != null ? `${report.temperature}°C` : null,
      report.humidity != null ? `${report.humidity}% umid.` : null,
    ].filter(Boolean).join(', '),
  };
}
