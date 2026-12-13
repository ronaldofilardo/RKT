import type { ScoreboardScoreState, ScoreboardSet } from '@/components/scoring/scoreboard-card.types';
import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { AdvancedMatchStats } from '@/core/report/compute-stats';

function isValidSetEntry(entry: unknown): entry is ScoreboardSet {
  if (typeof entry !== 'object' || entry === null) return false;
  const candidate = entry as Record<string, unknown>;
  return typeof candidate.player1 === 'number' && typeof candidate.player2 === 'number';
}

export function parseReportScoreState(raw: unknown): ScoreboardScoreState | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const candidate = raw as Record<string, unknown>;
  const hasSets = Array.isArray(candidate.sets) && candidate.sets.every(isValidSetEntry);
  if (!hasSets && !candidate.setsWon) return null;

  return {
    sets: hasSets ? (candidate.sets as ScoreboardSet[]) : undefined,
    setsWon:
      typeof candidate.setsWon === 'object' && candidate.setsWon !== null
        ? (candidate.setsWon as { player1: number; player2: number })
        : undefined,
    isFinished: typeof candidate.isFinished === 'boolean' ? candidate.isFinished : undefined,
    winner: candidate.winner === 'player1' || candidate.winner === 'player2' ? candidate.winner : null,
    server: typeof candidate.server === 'string' ? candidate.server : null,
  };
}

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
