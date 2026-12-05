import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { logger } from '@/lib/logger';
import { writeAuditLog } from './audit-log.service';

export type AccessEventType =
  | 'LOGIN_OK'
  | 'LOGIN_FAIL'
  | 'LOGOUT'
  | 'SESSION_REVOKED'
  | 'PASSWORD_CHANGED'
  | 'TEMP_PASSWORD_ISSUED';

export interface RecordAccessEventInput {
  userId?: string | null;
  identifierHash?: string | null;
  profile?: string | null;
  ctId?: string | null;
  event: AccessEventType;
  reason?: string | null;
  method?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
}

/**
 * Grava evento append-only em `access_events` sem expor PII.
 */
export async function recordAccessEvent(
  input: RecordAccessEventInput,
  tx?: Prisma.TransactionClient,
): Promise<void> {
  const client = tx ?? prisma;
  try {
    await client.accessEvent.create({
      data: {
        userId: input.userId ?? null,
        identifierHash: input.identifierHash ?? null,
        profile: input.profile ?? null,
        ctId: input.ctId ?? null,
        event: input.event,
        reason: input.reason ?? null,
        method: input.method ?? null,
        ipHash: input.ipHash ?? null,
        userAgent: input.userAgent ?? null,
      },
    });
  } catch (err) {
    logger.warn('[ACCESS EVENT] Falha ao registrar evento de acesso:', err);
  }
}

/**
 * Registra emissão de senha/link provisório em `access_events` e `audit_logs` (sem segredo).
 */
export async function recordTempPasswordIssued(
  input: {
    targetUserId: string;
    actorUserId?: string | null;
    profile?: string | null;
    ctId?: string | null;
    method: string;
    ipHash?: string | null;
    userAgent?: string | null;
  },
  tx?: Prisma.TransactionClient,
): Promise<void> {
  await recordAccessEvent(
    {
      userId: input.targetUserId,
      profile: input.profile ?? null,
      ctId: input.ctId ?? null,
      event: 'TEMP_PASSWORD_ISSUED',
      method: input.method,
      ipHash: input.ipHash ?? null,
      userAgent: input.userAgent ?? null,
    },
    tx,
  );
  await writeAuditLog(
    {
      actorUserId: input.actorUserId ?? null,
      action: 'TEMP_PASSWORD_ISSUED',
      resourceType: 'User',
      resourceId: input.targetUserId,
      ctId: input.ctId ?? null,
      ipHash: input.ipHash ?? null,
      userAgent: input.userAgent ?? null,
      meta: { method: input.method, profile: input.profile ?? null },
    },
    tx,
  ).catch(() => null);
}
