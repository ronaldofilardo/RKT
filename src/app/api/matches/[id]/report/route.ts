import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { getMatch } from '@/services/matchService';
import { canReadMatchComments } from '@/core/access';
import { resolveReportMatchAccess } from './report-match-access.logic';
import { buildReportIntegrity } from './report.integrity';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import { buildEngineConfig } from '@/core/scoring/engine-config';
import { buildReportSummary } from './report-summary.logic';
import { buildReportResponse } from './report-payload.logic';
import { checkReportAccess } from './report-access.logic';
import { loadReportTimeline } from './report-timeline-build.logic';
import { fetchReportComments, resolveReportScoreState } from './report-comments.logic';
import { flexibleIdValidator } from '@/schemas/common';

const ParamsSchema = z.object({ id: flexibleIdValidator });

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  return withAccessHandler(request, 'report:view', null, async ({ actor }) => {
    try {
      const parsedParams = ParamsSchema.safeParse(await params);
      if (!parsedParams.success) return NextResponse.json({ error: 'INVALID_PARAMS' }, { status: 400 });
      const { id } = parsedParams.data;

      const t0 = performance.now();
      const match = await getMatch(id);
      const matchAccess = match ? await resolveReportMatchAccess(id, match) : null;
      const dbMatchMs = Math.round((performance.now() - t0) * 10) / 10;

      const accessError = checkReportAccess(actor, match, matchAccess);
      if (accessError) return accessError;
      if (!match || !matchAccess) {
        return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
      }

      const canViewComments = canReadMatchComments(actor, matchAccess);
      const engineConfig = buildEngineConfig(match);
      const tTimeline = performance.now();
      const [{ pointLogs, scoreEdits, timelinePoints }, comments, initialScoreState] = await Promise.all([
        loadReportTimeline(id, engineConfig),
        fetchReportComments(id, canViewComments),
        resolveReportScoreState(id, match.scoreState ?? null),
      ]);
      const timelineLoadMs = Math.round((performance.now() - tTimeline) * 10) / 10;

      const tStats = performance.now();
      const summary = buildReportSummary(timelinePoints, match.format as any);
      const integrity = buildReportIntegrity(pointLogs, timelinePoints);
      const advancedStats = computeAdvancedStats(timelinePoints, match.format as any);
      const statsMs = Math.round((performance.now() - tStats) * 10) / 10;

      const visibleTimeline = canViewComments
        ? timelinePoints
        : timelinePoints.map(({ note: _note, hasAudioNote: _hasAudioNote, audioNoteMime: _audioNoteMime, audioNoteDuration: _audioNoteDuration, ...point }) => point);
      const responseScoreState = canViewComments ? initialScoreState : null;

      const payload = buildReportResponse({
        match,
        id,
        responseScoreState,
        timelinePoints: visibleTimeline,
        comments,
        summary,
        integrity,
        advancedStats,
        scoreEdits,
      });
      const body = JSON.stringify(payload);
      const totalMs = Math.round((performance.now() - t0) * 10) / 10;
      const payloadBytes = Buffer.byteLength(body, 'utf8');
      logger.debug('[MATCH REPORT PERF]', {
        matchId: id, pointCount: pointLogs.length, dbMatchMs, timelineLoadMs, statsMs, totalMs, payloadBytes,
      });

      return new NextResponse(body, {
        headers: {
          'Content-Type': 'application/json',
          'Server-Timing': `db;dur=${dbMatchMs}, timeline;dur=${timelineLoadMs}, stats;dur=${statsMs}, total;dur=${totalMs}`,
        },
      });
    } catch (error) {
      logger.error('[MATCH REPORT]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
