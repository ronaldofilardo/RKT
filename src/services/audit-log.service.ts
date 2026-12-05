import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { GENESIS_HASH, computeAuditHash } from '@/core/audit/audit-hash.logic';

export const AUDIT_CHAIN_LOCK_ID = 74190231;

export interface WriteAuditLogInput {
  actorUserId?: string | null;
  actorProfile?: string | null;
  actorCtId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  ctId?: string | null;
  meta?: Record<string, unknown> | null;
  ipHash?: string | null;
  userAgent?: string | null;
  requestId?: string | null;
}

async function appendChainedAudit(client: Prisma.TransactionClient, input: WriteAuditLogInput) {
  await client.$executeRaw`SELECT pg_advisory_xact_lock(${AUDIT_CHAIN_LOCK_ID})`;
  const last = await client.auditLog.findFirst({
    where: { chainSeq: { not: null } },
    orderBy: { chainSeq: 'desc' },
    select: { chainSeq: true, hash: true },
  });

  const chainSeq = (last?.chainSeq ?? 0) + 1;
  const prevHash = last?.hash ?? GENESIS_HASH;
  const createdAt = new Date();
  const hash = computeAuditHash({
    chainSeq,
    prevHash,
    actorUserId: input.actorUserId ?? null,
    actorProfile: input.actorProfile ?? null,
    actorCtId: input.actorCtId ?? null,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId ?? null,
    ctId: input.ctId ?? null,
    ipHash: input.ipHash ?? null,
    userAgent: input.userAgent ?? null,
    requestId: input.requestId ?? null,
    meta: input.meta ?? null,
    createdAt,
  });

  const metaData = input.meta === null ? Prisma.JsonNull : (input.meta as Prisma.InputJsonValue | undefined);
  return client.auditLog.create({
    data: {
      actorUserId: input.actorUserId ?? null,
      actorProfile: input.actorProfile ?? null,
      actorCtId: input.actorCtId ?? null,
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId ?? null,
      ctId: input.ctId ?? null,
      meta: metaData,
      ipHash: input.ipHash ?? null,
      userAgent: input.userAgent ?? null,
      requestId: input.requestId ?? null,
      chainSeq,
      prevHash,
      hash,
      createdAt,
    },
  });
}

/**
 * Grava evento append-only em `audit_logs` encadeado por hash SHA-256 sob advisory lock.
 */
export async function writeAuditLog(input: WriteAuditLogInput, tx?: Prisma.TransactionClient) {
  if (tx) return appendChainedAudit(tx, input);
  return prisma.$transaction((innerTx) => appendChainedAudit(innerTx, input));
}
