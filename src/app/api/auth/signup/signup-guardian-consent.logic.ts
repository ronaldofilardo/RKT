import type { Prisma } from '@prisma/client';
import { GUARDIAN_TERMS_VERSION } from '@/core/access';
import { getTermsVersionSpec } from '@/core/legal/terms-catalog';
import type { GuardianProfileInput } from '@/schemas/guardian';
import { recordTermsAcceptance } from '@/services/terms-acceptance.service';

type Tx = Prisma.TransactionClient;

interface ConsentBundleInput {
  guardianUserId: string;
  playerId: string;
  profile: GuardianProfileInput;
  ipHash: string;
  userAgent?: string | null;
  origem: string | null;
  now: Date;
}

/**
 * Tríade de consentimentos do menor (LGPD Art. 14 / ECA Digital):
 * `ConsentRecord` imutável + `ConsentEvent` auditável + trilha de auditoria do vínculo.
 */
export async function recordGuardianConsents(tx: Tx, input: ConsentBundleInput): Promise<void> {
  const { guardianUserId, playerId, profile, ipHash, userAgent = null, origem, now } = input;
  const verificationLevel = 'N1_CADASTRO_FAMILIAR';
  const termsVersion = GUARDIAN_TERMS_VERSION;
  const origin = origem ?? 'SIGNUP';
  const contentHash = getTermsVersionSpec('RESPONSAVEL', termsVersion).contentHash;

  await recordTermsAcceptance({ userId: guardianUserId, kind: 'TERMOS', origin, ipHash, userAgent }, tx);
  await recordTermsAcceptance({ userId: guardianUserId, kind: 'PRIVACIDADE', origin, ipHash, userAgent }, tx);
  await recordTermsAcceptance({ userId: guardianUserId, kind: 'RESPONSAVEL', version: termsVersion, origin, ipHash, userAgent }, tx);

  for (const purpose of profile.purposes) {
    await tx.consentRecord.create({
      data: { guardianUserId, playerId, purpose, termsVersion, grantedAt: now, ipHash },
    });
    await tx.consentEvent.create({
      data: {
        playerId,
        guardianUserId,
        purpose,
        action: 'GRANT',
        termsVersion,
        contentHash,
        ipHash,
        userAgent,
        authMethod: 'SIGNUP',
        verificationLevel,
      },
    });
  }

  await tx.auditLog.create({
    data: {
      actorUserId: guardianUserId,
      action: 'GUARDIAN_SIGNUP_COMPLETED',
      resourceType: 'User',
      resourceId: guardianUserId,
      meta: {
        playerId,
        relationship: profile.relationship,
        purposes: profile.purposes,
        accessMode: profile.accessMode,
        declaration: profile.declaration ?? true,
        termsVersion,
        contentHash,
        origem,
      },
      ipHash,
    },
  });
}
