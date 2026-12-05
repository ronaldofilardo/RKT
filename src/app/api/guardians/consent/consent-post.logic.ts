import { prisma } from '@/lib/prisma';
import { computeTermsContentHash } from '@/core/access/terms-constants';
import { LEGAL_DOCUMENTS } from '@/core/legal/legal-documents';

export interface PersistGuardianConsentInput {
  guardianUserId: string;
  playerId: string;
  purpose: 'DATA' | 'BROADCAST' | 'STATS';
  action: 'grant' | 'revoke';
  termsVersion: string;
  ipHash: string | null;
  userAgent: string | null;
}

/**
 * Persiste alteração de consentimento de forma atômica:
 * atualiza estado atual (`ConsentRecord`), anexa histórico (`ConsentEvent`) e registra `AuditLog`.
 */
export async function persistGuardianConsent(input: PersistGuardianConsentInput): Promise<void> {
  const { guardianUserId, playerId, purpose, action, termsVersion, ipHash, userAgent } = input;
  const contentHash = computeTermsContentHash(LEGAL_DOCUMENTS.B3_RESPONSAVEL_v1.body);
  const now = new Date();

  await prisma.$transaction(async (tx) => {
    if (action === 'revoke') {
      await tx.consentRecord.updateMany({
        where: { guardianUserId, playerId, purpose, revokedAt: null },
        data: { revokedAt: now },
      });
    } else {
      const existing = await tx.consentRecord.findFirst({
        where: { guardianUserId, playerId, purpose },
      });
      if (existing) {
        await tx.consentRecord.update({
          where: { id: existing.id },
          data: { revokedAt: null, grantedAt: now, termsVersion, ipHash },
        });
      } else {
        await tx.consentRecord.create({
          data: { guardianUserId, playerId, purpose, termsVersion, grantedAt: now, ipHash },
        });
      }
    }

    await tx.consentEvent.create({
      data: {
        playerId,
        guardianUserId,
        purpose,
        action: action === 'grant' ? 'GRANT' : 'REVOKE',
        termsVersion,
        contentHash,
        ipHash,
        userAgent,
      },
    });

    await tx.auditLog.create({
      data: {
        actorUserId: guardianUserId,
        action: action === 'grant' ? 'CONSENT_GRANTED' : 'CONSENT_REVOKED',
        resourceType: 'ConsentRecord',
        resourceId: playerId,
        meta: { purpose, termsVersion, contentHash },
        ipHash,
      },
    });
  });
}
