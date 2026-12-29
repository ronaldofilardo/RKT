import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { mergePlayers } from '@/services/player-merge.logic';
import { logger } from '@/lib/logger';
import { reportApiError } from '@/lib/api.logic';
import { withAccessHandler } from '@/lib/access-handler';

const BodySchema = z.object({
  sourceId: z.string().min(1),
  targetId: z.string().min(1),
});

const MERGE_CONFLICTS = new Set([
  'MERGE_MATCH_IN_PROGRESS',
  'MERGE_SELF_COLLISION',
  'ALREADY_MERGED',
  'TARGET_ALREADY_MERGED',
  'SAME_PLAYER',
]);

export async function POST(request: NextRequest) {
  return withAccessHandler(request, 'platform:player:merge', null, async ({ user }) => {
    try {
      const body = await request.json();
      const parsed = BodySchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() }, { status: 400 });
      }
      const { sourceId, targetId } = parsed.data;

      const result = await mergePlayers({ sourceId, targetId, actorUserId: user.id });
      return NextResponse.json({ message: 'Mesclagem realizada com sucesso.', data: result }, { status: 200 });
    } catch (error) {
      if (error instanceof Error && MERGE_CONFLICTS.has(error.message)) {
        return NextResponse.json({ error: error.message, message: 'Não foi possível mesclar os atletas.' }, { status: 409 });
      }
      logger.error('[PLAYER MERGE POST]', error);
      return reportApiError(error);
    }
  });
}
