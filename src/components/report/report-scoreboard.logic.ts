import type { ScoreboardScoreState, ScoreboardSet } from '@/components/scoring/scoreboard-card.types';
import type { ReportData } from '@/app/match/[id]/report/report.types';
import type { AdvancedMatchStats, SetBreakdown } from '@/core/report/compute-stats';
import { normalizeScoreState } from '@/core/scoring/score-normalizer';
import type { TennisFormat } from '@/core/scoring/types';

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function unwrapRawScoreState(raw: unknown): unknown {
  let parsed: unknown = raw;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return null;
    }
  }
  if (!isObjectRecord(parsed)) return null;
  if (isObjectRecord(parsed.state) && !Array.isArray(parsed.history)) {
    return parsed.state;
  }
  return parsed;
}

function parseSetsWonFallback(candidate: Record<string, unknown>): ScoreboardScoreState | null {
  if (!isObjectRecord(candidate.setsWon)) return null;
  const setsWon = candidate.setsWon as { player1: number; player2: number };
  return {
    setsWon,
    isFinished: typeof candidate.isFinished === 'boolean' ? candidate.isFinished : undefined,
    winner: candidate.winner === 'player1' || candidate.winner === 'player2' ? candidate.winner : null,
    server: typeof candidate.server === 'string' ? candidate.server : null,
  };
}

export function parseReportScoreState(raw: unknown, format?: TennisFormat): ScoreboardScoreState | null {
  const unwrapped = unwrapRawScoreState(raw);
  if (!isObjectRecord(unwrapped)) return null;

  const normalized = normalizeScoreState(unwrapped, format);
  if (normalized && Array.isArray(normalized.sets)) {
    return {
      sets: normalized.sets,
      setsWon: normalized.setsWon,
      isFinished: normalized.isFinished,
      winner: normalized.winner ?? null,
      server: normalized.server ?? null,
    };
  }

  return parseSetsWonFallback(unwrapped);
}

function mapBreakdownToScoreboardSet(sb: SetBreakdown): ScoreboardSet {
  if (sb.isMatchTiebreak) {
    return {
      player1: 0,
      player2: 0,
      isTiebreak: true,
      tiebreakScore: { player1: sb.tiebreakP1 ?? sb.p1Points, player2: sb.tiebreakP2 ?? sb.p2Points },
    };
  }
  const hasTb = sb.isTiebreak && sb.tiebreakP1 != null && sb.tiebreakP2 != null;
  return {
    player1: sb.p1Games,
    player2: sb.p2Games,
    isTiebreak: sb.isTiebreak,
    tiebreakScore: hasTb ? { player1: sb.tiebreakP1!, player2: sb.tiebreakP2! } : null,
  };
}

export function buildFallbackScoreStateFromBreakdown(
  report: ReportData,
  setBreakdown?: SetBreakdown[],
): ScoreboardScoreState | null {
  if (!setBreakdown || setBreakdown.length === 0) return null;
  const winner =
    report.winnerId === report.player1.id ? 'player1' : report.winnerId === report.player2.id ? 'player2' : null;
  return {
    sets: setBreakdown.map(mapBreakdownToScoreboardSet),
    isFinished: report.state === 'FINISHED',
    winner,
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
