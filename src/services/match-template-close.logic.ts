import { prisma } from '@/lib/prisma';
import { writeAuditLog } from './audit-log.service';
import { safeRevalidateTag } from '@/lib/server-cache.logic';
import { PUBLIC_MATCH_POOL_TAG } from '@/app/api/matches/pool/pool-list.logic';

export type CloseTemplateResult =
  | { ok: true }
  | { ok: false; status: 400 | 403 | 404; error: string; message: string };

/**
 * Encerra o cartaz no pool (soft-delete). As anotações derivadas continuam
 * existindo e seguem soberanas — apenas o template deixa de ser encontrado.
 */
export async function closePublicTemplate(
  templateId: string,
  actorUserId: string,
  gestorCtIds: readonly string[] = [],
): Promise<CloseTemplateResult> {
  const match = await prisma.match.findFirst({
    where: { id: templateId, deletedAt: null },
    select: { createdByUserId: true, isPublicTemplate: true, isTemplate: true, ctId: true },
  });

  if (!match) {
    return { ok: false, status: 404, error: 'MATCH_NOT_FOUND', message: 'Partida não encontrada' };
  }

  if (!match.isPublicTemplate && !match.isTemplate) {
    return {
      ok: false,
      status: 400,
      error: 'NOT_A_TEMPLATE',
      message: 'Esta partida não é um template público',
    };
  }

  let isGestorOwner = Boolean(match.ctId && gestorCtIds.includes(match.ctId));
  if (!isGestorOwner && match.ctId === null && match.createdByUserId && gestorCtIds.length > 0 && prisma.membership?.findFirst) {
    const creatorMember = await prisma.membership.findFirst({
      where: { userId: match.createdByUserId, ctId: { in: [...gestorCtIds] }, status: 'ACTIVE' },
      select: { id: true },
    });
    isGestorOwner = Boolean(creatorMember);
  }
  if (match.createdByUserId !== actorUserId && !isGestorOwner) {
    return {
      ok: false,
      status: 403,
      error: 'FORBIDDEN',
      message: 'Apenas o criador pode encerrar o template',
    };
  }

  await prisma.match.update({
    where: { id: templateId },
    data: { deletedAt: new Date(), deletedBy: actorUserId },
  });
  if (match.isPublicTemplate) safeRevalidateTag(PUBLIC_MATCH_POOL_TAG);

  await writeAuditLog({
    actorUserId,
    action: 'MATCH_TEMPLATE_CLOSED',
    resourceType: 'Match',
    resourceId: templateId,
    ctId: match.ctId ?? null,
  });

  return { ok: true };
}
