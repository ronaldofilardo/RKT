import { NextRequest, NextResponse } from 'next/server';
import { checkMatchExists, getUserSessions, reactivateOrCreateSession } from '@/services/sessionService';
import { StartSessionInputSchema } from '@/schemas/session';
import { logger } from '@/lib/logger';
import { recordMatchAudit } from '@/services/match-audit.service';
import { assertMatchWritable } from '../match-personal-writable-guard.logic';
import { resumeSuspendedSession } from './session-resume.logic';
import { buildSnapshotResponseFields, guardSessionMatch } from './session-post-helpers.logic';
import type { Actor } from '@/core/access';

type RLSUser = { id: string; role: string } | null | undefined;

export async function postSessionResponse(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
  user: RLSUser,
  actor?: Actor | null,
): Promise<NextResponse> {
  try {
    const { id: matchId } = await params;
    if (!user) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

    const match = await checkMatchExists(matchId);
    const guard = guardSessionMatch(match as { isTemplate?: boolean; createdByUserId?: string | null; state: string } | null, user.id);
    if (guard || !match) return guard!;
    const blocked = await assertMatchWritable((match as { ctId?: string | null }).ctId, user.id, actor);
    if (blocked) return blocked;

    const parsedBody = StartSessionInputSchema.safeParse(await request.json().catch(() => ({})));
    const autoStarted = parsedBody.success ? (parsedBody.data.autoStarted ?? false) : false;

    const allSessions = await getUserSessions(matchId, user.id);
    const prevSession = allSessions[0];
    if (autoStarted && prevSession && prevSession.isActive === false) {
      await recordMatchAudit({ action: 'ANNOTATION_STARTED', matchId, actorUserId: user.id, meta: { sessionId: prevSession.id, resumed: true } });
      return resumeSuspendedSession(match, prevSession);
    }

    const isNew = allSessions.length === 0;
    const session = await reactivateOrCreateSession(matchId, user.id);
    const wasSuspended = !isNew && prevSession.isActive === false;
    await recordMatchAudit({ action: 'ANNOTATION_STARTED', matchId, actorUserId: user.id, meta: { sessionId: session.id, resumed: wasSuspended } });

    const snapshotFields = buildSnapshotResponseFields(
      wasSuspended, prevSession?.matchStateSnapshot, match.version ?? 0, match._count?.pointLog, match.scoreState,
    );
    return NextResponse.json({ ...session, ...snapshotFields }, { status: isNew ? 201 : 200 });
  } catch (error) {
    logger.error('[POST /api/matches/:id/sessions] Error:', error);
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR', message: 'Erro ao criar sessão' }, { status: 500 });
  }
}
