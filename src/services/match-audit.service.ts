import type { Prisma } from '@prisma/client';
import { logger } from '@/lib/logger';
import { writeAuditLog } from './audit-log.service';

export type MatchAuditAction =
  | 'MATCH_CREATED'
  | 'ANNOTATION_STARTED'
  | 'ANNOTATION_ENDED'
  | 'POINT_VOIDED'
  | 'SCORE_EDITED'
  | 'MATCH_FINISHED'
  | 'MATCH_DELETED'
  | 'COMMENT_DELETED'
  | 'VISIBILITY_CHANGED'
  | 'SHARE_LINK_CREATED'
  | 'SHARE_LINK_REVOKED';

export interface RecordMatchAuditInput {
  action: MatchAuditAction;
  matchId: string;
  actorUserId?: string | null;
  ctId?: string | null;
  meta?: Record<string, unknown> | null;
  ipHash?: string | null;
  userAgent?: string | null;
}

/**
 * Registra evento do ciclo de vida da partida no `AuditLog` encadeado,
 * sem interromper a operação em quadra caso haja falha transitória.
 */
export async function recordMatchAudit(
  input: RecordMatchAuditInput,
  tx?: Prisma.TransactionClient,
): Promise<void> {
  try {
    await writeAuditLog(
      {
        actorUserId: input.actorUserId ?? null,
        action: input.action,
        resourceType: 'Match',
        resourceId: input.matchId,
        ctId: input.ctId ?? null,
        ipHash: input.ipHash ?? null,
        userAgent: input.userAgent ?? null,
        meta: input.meta ?? null,
      },
      tx,
    );
  } catch (err) {
    logger.warn(`[MATCH AUDIT] Falha ao registrar ${input.action}:`, err);
  }
}
