import { prisma } from '@/lib/prisma';

export interface FeedAggregation {
  match: { id: string; state: string; version: number; updatedAt: Date } | null;
  pointCount: number;
  maxSeq: number;
  maxPtUpdMs: number;
  lastReceivedAt: Date | null;
  lastHeartbeatAt: Date | null;
  annotatorName: string | null;
  hasActiveSession: boolean;
  lastSessionChangeAt?: Date | null;
  scoreEditCount: number;
}

interface RawFeedRow {
  id: string;
  state: string;
  version: number;
  updatedAt: Date;
  pointCount: bigint | number;
  maxSeq: number | null;
  maxPtUpd: Date | null;
  lastReceivedAt: Date | null;
  lastHeartbeatAt: Date | null;
  annotatorName: string | null;
  hasActiveSession: boolean;
  lastSessionChangeAt: Date | null;
  scoreEditCount: bigint | number;
}

/** Pré-checagem em 1 query SQL parametrizada (< 150 bytes) para polling ao vivo no Neon. */
export async function getFeedAggregation(matchId: string): Promise<FeedAggregation | null> {
  const rows = await prisma.$queryRaw<RawFeedRow[]>`
    SELECT m.id, m.state::text AS state, m.version, m."updatedAt",
      COALESCE(pt.cnt, 0) AS "pointCount", pt.max_seq AS "maxSeq", pt.max_upd AS "maxPtUpd",
      pt.max_rcv AS "lastReceivedAt", act."lastHeartbeatAt", act.annotator_name AS "annotatorName",
      (act.session_id IS NOT NULL) AS "hasActiveSession", lat."updatedAt" AS "lastSessionChangeAt",
      COALESCE(se.cnt, 0) AS "scoreEditCount"
    FROM "Match" m
    LEFT JOIN LATERAL (
      SELECT COUNT(*)::bigint AS cnt, MAX("sequenceNumber") AS max_seq, MAX("updatedAt") AS max_upd, MAX("receivedAt") AS max_rcv
      FROM "PointLog" WHERE "matchId" = m.id AND "voidedAt" IS NULL
    ) pt ON true
    LEFT JOIN LATERAL (
      SELECT s.id AS session_id, s."lastHeartbeatAt", u.name AS annotator_name
      FROM "match_annotation_sessions" s LEFT JOIN "users" u ON u.id = s."annotatorUserId"
      WHERE s."matchId" = m.id AND s."isActive" = true ORDER BY s."startedAt" DESC LIMIT 1
    ) act ON true
    LEFT JOIN LATERAL (
      SELECT s."updatedAt" FROM "match_annotation_sessions" s
      WHERE s."matchId" = m.id ORDER BY s."updatedAt" DESC LIMIT 1
    ) lat ON true
    LEFT JOIN LATERAL (
      SELECT COUNT(*)::bigint AS cnt FROM "match_score_edits" WHERE "matchId" = m.id
    ) se ON true
    WHERE m.id = ${matchId} AND m."deletedAt" IS NULL LIMIT 1`;
  const row = rows[0];
  if (!row) return null;
  return {
    match: { id: row.id, state: row.state, version: Number(row.version), updatedAt: row.updatedAt },
    pointCount: Number(row.pointCount),
    maxSeq: row.maxSeq ?? 0,
    maxPtUpdMs: row.maxPtUpd ? new Date(row.maxPtUpd).getTime() : 0,
    lastReceivedAt: row.lastReceivedAt ?? null,
    lastHeartbeatAt: row.lastHeartbeatAt ?? null,
    annotatorName: row.annotatorName ?? null,
    hasActiveSession: Boolean(row.hasActiveSession),
    lastSessionChangeAt: row.lastSessionChangeAt ?? null,
    scoreEditCount: Number(row.scoreEditCount),
  };
}

export function computeFeedFingerprint(agg: FeedAggregation): string {
  const matchUpdMs = new Date(agg.match!.updatedAt).getTime();
  // `lastHeartbeatAt` e `lastSessionChangeAt` não entram no `rev` (evita rebuild a cada heartbeat).
  const annotatorKey = encodeURIComponent(agg.annotatorName ?? '');
  return `${agg.match!.version}_${agg.match!.state}_${agg.pointCount}_${agg.maxSeq}_${agg.maxPtUpdMs}_${matchUpdMs}_${agg.scoreEditCount}_${annotatorKey}`;
}

