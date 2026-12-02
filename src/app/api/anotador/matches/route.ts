import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { withAccessHandler } from '@/lib/access-handler';
import { extractPagination, reportApiError } from '@/lib/api.logic';
import { logger } from '@/lib/logger';
import { BASE_MATCH_SELECT } from '@/services/match-repository-select.data';
import { normalizeScoreState } from '@/core/scoring/score-normalizer';
import type { TennisFormat } from '@/core/scoring/types';

export const dynamic = 'force-dynamic';

/** Lista apenas partidas em que o usuário atuou como anotador (B.4 cl. 4.1-4.2). */
export async function GET(request: NextRequest) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const { cursor, limit } = extractPagination(request.nextUrl.searchParams);
      const matches = await prisma.match.findMany({
        take: limit,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
        where: {
          deletedAt: null,
          isTemplate: false,
          isPublicTemplate: false,
          annotationSessions: { some: { annotatorUserId: user.id } },
        },
        select: BASE_MATCH_SELECT,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      });

      const nextCursor = matches.length === limit ? matches[matches.length - 1].id : null;
      const items = matches.map(({ scoreState, ...rest }) => ({
        ...rest,
        scoreSummary: scoreState ? normalizeScoreState(scoreState, rest.format as TennisFormat) : null,
      }));

      return NextResponse.json({ data: { matches: items, nextCursor } });
    } catch (error) {
      logger.error('[ANOTADOR MATCHES GET]', error);
      return reportApiError(error);
    }
  });
}
