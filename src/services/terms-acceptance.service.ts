import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { getTermsVersionSpec, type TermsKind } from '@/core/legal/terms-catalog';
import { writeAuditLog } from './audit-log.service';

export type TermsAcceptanceOrigin = 'SIGNUP' | 'SIGNUP_GESTOR' | 'COACH_ECA' | 'INVITE' | 'REACCEPT';

export interface RecordTermsAcceptanceInput {
  userId: string;
  kind: TermsKind;
  version?: string;
  origin: string;
  ipHash?: string | null;
  userAgent?: string | null;
  auditAction?: string;
  ctId?: string | null;
}

async function persistTermsAcceptance(
  client: Prisma.TransactionClient,
  input: RecordTermsAcceptanceInput,
): Promise<void> {
  const spec = getTermsVersionSpec(input.kind, input.version);
  const termsVersion = await client.termsVersion.upsert({
    where: { kind_version: { kind: spec.kind, version: spec.version } },
    update: { contentHash: spec.contentHash, archivedUrl: spec.archivedUrl },
    create: {
      kind: spec.kind,
      version: spec.version,
      contentHash: spec.contentHash,
      archivedUrl: spec.archivedUrl,
    },
    select: { id: true },
  });

  await client.termsAcceptance.create({
    data: {
      userId: input.userId,
      termsVersionId: termsVersion.id,
      contentHash: spec.contentHash,
      origin: input.origin,
      ipHash: input.ipHash ?? null,
      userAgent: input.userAgent ?? null,
    },
  });

  await writeAuditLog(
    {
      actorUserId: input.userId,
      action: input.auditAction ?? 'TERMS_ACCEPTED',
      resourceType: 'User',
      resourceId: input.userId,
      ctId: input.ctId ?? null,
      ipHash: input.ipHash ?? null,
      userAgent: input.userAgent ?? null,
      meta: {
        kind: spec.kind,
        termsVersion: spec.version,
        contentHash: spec.contentHash,
        origin: input.origin,
      },
    },
    client,
  );
}

/**
 * Registra aceite versionado em `terms_versions` + `terms_acceptances` + `audit_logs`.
 */
export async function recordTermsAcceptance(
  input: RecordTermsAcceptanceInput,
  tx?: Prisma.TransactionClient,
): Promise<void> {
  if (tx) {
    await persistTermsAcceptance(tx, input);
    return;
  }
  await prisma.$transaction((innerTx) => persistTermsAcceptance(innerTx, input));
}
