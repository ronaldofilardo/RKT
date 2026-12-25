import type { MatchAccess } from '@/core/access';
import { getMatchAccess } from '@/services/match-access-service';

interface HistoricalPlayerCt {
  ctId: string;
  status?: string;
  since?: Date | null;
  endedAt?: Date | null;
}

interface MatchPlayerWithCts {
  id?: string;
  playerCts?: HistoricalPlayerCt[];
}

export interface MatchRowWithAccess {
  createdAt?: Date;
  createdByUserId?: string | null;
  ctId?: string | null;
  isTemplate?: boolean;
  isOfficialClubAnnotation?: boolean;
  player1Id?: string | null;
  player2Id?: string | null;
  player1PartnerId?: string | null;
  player2PartnerId?: string | null;
  player1?: MatchPlayerWithCts | null;
  player2?: MatchPlayerWithCts | null;
  player1Partner?: MatchPlayerWithCts | null;
  player2Partner?: MatchPlayerWithCts | null;
  annotationSessions?: Array<{ annotatorUserId: string }>;
}

const HISTORICAL_STATUSES = new Set(['ACTIVE', 'INACTIVE', 'ENDED']);

function isPlayerCtValidForMatch(pct: HistoricalPlayerCt, matchCreatedAt: Date): boolean {
  if (!pct.status || pct.status === 'ACTIVE') return true;
  if (!HISTORICAL_STATUSES.has(pct.status)) return false;
  const since = pct.since ?? new Date(0);
  if (matchCreatedAt < since) return false;
  return pct.endedAt === null || pct.endedAt === undefined || matchCreatedAt <= pct.endedAt;
}

function buildMatchAccessFromRow(row: MatchRowWithAccess): MatchAccess {
  const createdAt = row.createdAt ?? new Date(0);
  const allPcts = [
    ...(row.player1?.playerCts ?? []),
    ...(row.player2?.playerCts ?? []),
    ...(row.player1Partner?.playerCts ?? []),
    ...(row.player2Partner?.playerCts ?? []),
  ];

  return {
    createdByUserId: row.createdByUserId ?? null,
    ctId: row.ctId ?? null,
    isTemplate: Boolean(row.isTemplate),
    isOfficialClubAnnotation: Boolean(row.isOfficialClubAnnotation),
    annotatorUserIds: (row.annotationSessions ?? []).map((s) => s.annotatorUserId),
    participantPlayerIds: [
      row.player1Id ?? row.player1?.id,
      row.player2Id ?? row.player2?.id,
      row.player1PartnerId ?? row.player1Partner?.id,
      row.player2PartnerId ?? row.player2Partner?.id,
    ].filter((playerId): playerId is string => Boolean(playerId)),
    participantCtIds: allPcts
      .filter((pct) => isPlayerCtValidForMatch(pct, createdAt))
      .map((pct) => pct.ctId),
  };
}

/** Evita segunda consulta à tabela `Match` quando `getMatch` já trouxe `annotationSessions`. */
export async function resolveReportMatchAccess(
  matchId: string,
  match: MatchRowWithAccess,
): Promise<MatchAccess | null> {
  if (Array.isArray(match.annotationSessions)) {
    return buildMatchAccessFromRow(match);
  }
  return getMatchAccess(matchId, match);
}
