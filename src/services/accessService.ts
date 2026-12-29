import type { Actor } from '@/core/access';
import { prisma } from '@/lib/prisma';
import { invalidateSessionCache } from '@/lib/session-version.logic';
import { getCachedActor, clearActorCache } from './access-actor-cache.logic';
import { recordAccessEvent } from './access-event.service';
import { writeAuditLog } from './audit-log.service';

/** Ator completo para `can()`. React.cache() por requisição + cache por instância (TTL 60 s). */
export async function getActor(
  userId: string,
  contextId?: string | null,
  now?: Date,
  activeArea?: string | null,
): Promise<Actor | null> {
  return getCachedActor(userId, contextId, now, activeArea);
}

export function invalidateActor(userId?: string): void {
  clearActorCache(userId);
}

export interface BumpSessionContext {
  reason?: string;
  actorUserId?: string;
  ipHash?: string | null;
  userAgent?: string | null;
}

/** Encerra todas as sessões da conta (troca de senha/vínculo/suspensão/novo login). */
export async function bumpSessionVersion(userId: string, context?: BumpSessionContext): Promise<number> {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { sessionVersion: { increment: 1 } },
    select: { sessionVersion: true },
  });
  const nextVersion = updated?.sessionVersion ?? 1;
  invalidateActor(userId);
  invalidateSessionCache(userId);

  const reason = context?.reason ?? 'SESSION_INVALIDATED';
  if (reason === 'NEW_DEVICE_LOGIN' && nextVersion <= 1) {
    return nextVersion;
  }

  const ipHash = context?.ipHash ?? null;
  const userAgent = context?.userAgent ?? null;
  await Promise.all([
    recordAccessEvent({ userId, event: 'SESSION_REVOKED', reason, ipHash, userAgent }).catch(() => null),
    writeAuditLog({
      actorUserId: context?.actorUserId ?? userId,
      action: 'SESSION_REVOKED',
      resourceType: 'User',
      resourceId: userId,
      ipHash,
      userAgent,
      meta: { reason },
    }).catch(() => null),
  ]);
  return nextVersion;
}
