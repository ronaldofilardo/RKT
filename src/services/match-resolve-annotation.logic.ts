import { prisma } from '@/lib/prisma';
import { ConflictError, ForbiddenError, NotFoundError, getPrismaErrorCode } from '@/lib/errors';
import type { Actor } from '@/core/access/types';
import {
  buildDerivedAnnotationData,
  canResolveTargetMatch,
  type TemplateRecord,
} from './match-resolve-payload.logic';
import { writeAuditLog } from './audit-log.service';

async function findActiveDerived(templateId: string, userId: string) {
  return prisma.match.findFirst({
    where: {
      sourceMatchId: templateId,
      createdByUserId: userId,
      deletedAt: null,
      state: { not: 'CANCELLED' },
    },
    select: { id: true, state: true },
  });
}

function alreadyAnnotatingResponse(matchId: string, state: string, mode: 'resolve' | 'create') {
  if (mode === 'create') {
    throw new ConflictError('Você já está anotando esta partida', {
      code: 'ALREADY_ANNOTATING',
      matchId,
    });
  }
  return { matchId, created: false, state, match: undefined as unknown };
}

/**
 * Resolve ou cria a anotação soberana do ator para um cartaz (template `[12421]`)
 * ou partida raiz legada em que o treinador foi explicitamente designado.
 */
export async function resolveOrCreateAnnotation(
  templateId: string,
  actor: Actor,
  mode: 'resolve' | 'create' = 'resolve',
  ctId?: string | null,
) {
  const [templateRaw, existingRaw] = await Promise.all([
    prisma.match.findFirst({
      where: { id: templateId, deletedAt: null },
      include: { assignedCoaches: { select: { coachId: true } } },
    }),
    findActiveDerived(templateId, actor.userId),
  ]);
  const template = templateRaw as TemplateRecord | null;

  if (!template) throw new NotFoundError('MatchTemplate', templateId);
  const canResolve = await canResolveTargetMatch(template, actor);
  if (!canResolve) {
    throw new ForbiddenError('MATCH_TEMPLATE_ACCESS');
  }

  const isLegacyOwnedMatch =
    !template.isTemplate && !template.isPublicTemplate && template.createdByUserId === actor.userId;
  if (isLegacyOwnedMatch) {
    return alreadyAnnotatingResponse(template.id, template.state, mode);
  }

  if (existingRaw) return alreadyAnnotatingResponse(existingRaw.id, existingRaw.state, mode);

  if (template.state === 'FINISHED' || template.state === 'CANCELLED') {
    throw new ConflictError('Esta partida já foi encerrada');
  }

  const { data, resolvedCtId } = buildDerivedAnnotationData(template, actor, ctId);

  try {
    const derived = await prisma.match.create({ data, select: { id: true, state: true } });

    await writeAuditLog({
      actorUserId: actor.userId,
      action: 'MATCH_ANNOTATION_CREATED',
      resourceType: 'Match',
      resourceId: derived.id,
      ctId: resolvedCtId,
      meta: { sourceMatchId: templateId, eventScope: template.eventScope },
    });

    return { matchId: derived.id, created: true, state: derived.state, match: derived };
  } catch (error) {
    if (getPrismaErrorCode(error) === 'P2002') {
      const raced = await findActiveDerived(templateId, actor.userId);
      if (raced) return alreadyAnnotatingResponse(raced.id, raced.state, mode);
    }
    throw error;
  }
}
