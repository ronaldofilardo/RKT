import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { getMatch } from '@/services/matchService';
import { canReadMatchComments } from '@/core/access';
import { getMatchAccess } from '@/services/match-access-service';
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

      const [match, directAccess] = await Promise.all([getMatch(id), getMatchAccess(id)]);
      const matchAccess = directAccess ?? (match ? await getMatchAccess(id, match) : null);

      const accessError = checkReportAccess(actor, match, matchAccess);
      if (accessError) return accessError;
      if (!match || !matchAccess) {
        return NextResponse.json({ error: 'MATCH_NOT_FOUND' }, { status: 404 });
      }

      const canViewComments = canReadMatchComments(actor, matchAccess);
      const engineConfig = buildEngineConfig(match);
      const [{ pointLogs, scoreEdits, timelinePoints }, comments, initialScoreState] = await Promise.all([
        loadReportTimeline(id, engineConfig),
        fetchReportComments(id, canViewComments),
        resolveReportScoreState(id, match.scoreState ?? null),
      ]);

      const summary = buildReportSummary(timelinePoints, match.format as any);
      const integrity = buildReportIntegrity(pointLogs, timelinePoints);
      const advancedStats = computeAdvancedStats(timelinePoints, match.format as any);

      const visibleTimeline = canViewComments
        ? timelinePoints
        : timelinePoints.map(({ note: _note, hasAudioNote: _hasAudioNote, audioNoteMime: _audioNoteMime, audioNoteDuration: _audioNoteDuration, ...point }) => point);
      const responseScoreState = canViewComments ? initialScoreState : null;

      return NextResponse.json(buildReportResponse({
        match,
        id,
        responseScoreState,
        timelinePoints: visibleTimeline,
        comments,
        summary,
        integrity,
        advancedStats,
        scoreEdits,
      }));
    } catch (error) {
      logger.error('[MATCH REPORT]', error);
      return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
    }
  });
}
