import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/lib/logger';
import { withAccessHandler } from '@/lib/access-handler';
import { MarkSessionAbandonedInputSchema } from '@/schemas/contracts';
import { getSessionWithMatch, getMatchScoreState, updateSession } from '@/services/sessionService';
import { SessionPathParamsSchema } from '@/schemas/comment';
import { recordMatchAudit } from '@/services/match-audit.service';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sessionId: string }> }
) {
  return withAccessHandler(request, null, null, async ({ user }) => {
    try {
      const parsedParams = SessionPathParamsSchema.safeParse(await params);
      if (!parsedParams.success) return NextResponse.json({ error: 'INVALID_PARAMS' }, { status: 400 });
      const { id: matchId, sessionId } = parsedParams.data;
      if (!user) {
        return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
      }

      const session = await getSessionWithMatch(sessionId, matchId);

      if (!session || session.matchId !== matchId) {
        return NextResponse.json(
          { error: 'SESSION_NOT_FOUND' },
          { status: 404 }
        );
      }

      if (session.annotatorUserId !== user.id && user.role !== 'ADMIN') {
        return NextResponse.json(
          { error: 'FORBIDDEN', message: 'Only the annotator or admin can abandon a session' },
          { status: 403 }
        );
      }

      if (session.status === 'COMPLETED' || session.status === 'ABANDONED') {
        return NextResponse.json({
          message: 'Session already ended',
          id: session.id,
          status: session.status,
        });
      }

      const body = await request.json().catch(() => ({}));
      const parsed = MarkSessionAbandonedInputSchema.safeParse(body);

      if (!parsed.success) {
        return NextResponse.json(
          { error: 'INVALID_INPUT', details: parsed.error.errors },
          { status: 400 }
        );
      }

      const match = await getMatchScoreState(matchId);

      let matchStateSnapshot = parsed.data.matchStateSnapshot;

      if (!matchStateSnapshot && match?.scoreState) {
        matchStateSnapshot = typeof match.scoreState === 'string'
          ? match.scoreState
          : JSON.stringify(match.scoreState);
      }

      const updated = await updateSession(sessionId, {
        status: 'ABANDONED',
        isActive: false,
        matchStateSnapshot: matchStateSnapshot ?? null,
      });
      await recordMatchAudit({ action: 'ANNOTATION_ENDED', matchId, actorUserId: user.id, meta: { sessionId, endReason: 'ABANDONED' } });

      return NextResponse.json(updated);
    } catch (error) {
      logger.error('[POST /api/matches/:id/sessions/:sessionId/abandon] Error:', error);
      return NextResponse.json(
        { error: 'INTERNAL_SERVER_ERROR', message: 'Erro ao marcar sessão como abandonada' },
        { status: 500 }
      );
    }
  });
}
