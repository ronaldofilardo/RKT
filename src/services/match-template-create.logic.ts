import { prisma } from '@/lib/prisma';
import type { CreateMatchInput, MatchEventScope } from '@/schemas/contracts';
import { buildCreateMatchData } from './match-create-build.logic';
import { assertPublicMatchGuards } from './match-template-guards.logic';
import { assertCreateMatchEcaGuards } from './match-create-eca-guard.logic';
import { notifyPoolMatchCreated } from './notification-create.logic';
import { resolveMatchCtId, type MatchCtUser } from './match-ct-id.logic';
import { writeAuditLog } from './audit-log.service';
import { safeRevalidateTag } from '@/lib/server-cache.logic';
import { PUBLIC_MATCH_POOL_TAG } from '@/app/api/matches/pool/pool-list.logic';

export { createAnnotationFromTemplate } from './match-annotation-create.logic';

const ANNOTATION_INCLUDE = {
  player1: true,
  player2: true,
  player1Partner: true,
  player2Partner: true,
} as const;

export async function createEventTemplate(
  data: CreateMatchInput,
  createdByUserId: string,
  user?: MatchCtUser,
) {
  const scope: MatchEventScope =
    data.eventScope && data.eventScope !== 'PRIVATE_PERSONAL'
      ? data.eventScope
      : data.isPublicTemplate ? 'PUBLIC' : 'PRIVATE_PERSONAL';
  const isPublic = scope === 'PUBLIC';
  if (isPublic) {
    await assertCreateMatchEcaGuards(prisma, {
      visibility: 'PUBLIC',
      eventScope: scope,
      isPublicTemplate: true,
      playerIds: [data.player1Id, data.player2Id, data.player1PartnerId, data.player2PartnerId],
    });
    await assertPublicMatchGuards({
      createdByUserId,
      playerIds: [data.player1Id, data.player2Id, data.player1PartnerId, data.player2PartnerId],
    });
  }
  // Contexto ativo do criador vence o `ctId` vindo do formulário (Fase C).
  const ctId = resolveMatchCtId(user, data.ctId);

  const created = await prisma.$transaction(async (tx) => {
    const match = await tx.match.create({
      data: buildCreateMatchData(
        {
          ...data,
          ctId,
          isTemplate: true,
          isPublicTemplate: isPublic,
          eventScope: scope,
          sourceMatchId: undefined,
          visibility: isPublic ? 'PUBLIC' : (scope === 'PRIVATE_PERSONAL' ? 'PRIVATE' : 'CIRCLE'),
        },
        createdByUserId,
      ),
      include: ANNOTATION_INCLUDE,
    });
    await writeAuditLog(
      {
        actorUserId: createdByUserId, action: 'MATCH_TEMPLATE_CREATED',
        resourceType: 'Match', resourceId: match.id, ctId: match.ctId ?? null,
        meta: { format: match.format, eventScope: scope },
      },
      tx,
    );
    await notifyPoolMatchCreated(match, createdByUserId, tx, isPublic);
    return match;
  });
  if (isPublic) safeRevalidateTag(PUBLIC_MATCH_POOL_TAG);
  return created;
}

export async function createPublicTemplate(data: CreateMatchInput, createdByUserId: string) {
  return createEventTemplate({ ...data, isPublicTemplate: true, eventScope: 'PUBLIC' }, createdByUserId);
}
