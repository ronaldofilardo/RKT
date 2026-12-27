import { prisma } from '@/lib/prisma';
import { recordTermsAcceptance } from '@/services/terms-acceptance.service';
import { recordLayer1TermsAcceptance } from '@/services/terms-layer1.service';

export interface AcceptGuardianInviteTxInput {
  inviteId: string;
  playerId: string;
  userId: string;
  relationship: string;
  purposes: Array<'DATA' | 'BROADCAST' | 'POOL_VISIBILITY' | 'STATS'>;
  termsVersion: string;
  contentHash?: string;
  guardianName?: string;
  cleanedCpf: string | null;
  ipHash: string | null;
  userAgent: string | null;
  verificationLevel: 'N2_PRE_VALIDADO' | 'N1_CONVITE';
  now: Date;
}

export type AcceptGuardianInviteTxResult =
  | { ok: true }
  | { ok: false; error: 'INVITE_ALREADY_USED' | 'MONOTUTELA_CONFLICT'; message: string };

class AcceptTxConflictError extends Error {
  constructor(public readonly code: 'INVITE_ALREADY_USED' | 'MONOTUTELA_CONFLICT', message: string) {
    super(message);
  }
}

export async function runAcceptGuardianInviteTx(input: AcceptGuardianInviteTxInput): Promise<AcceptGuardianInviteTxResult> {
  try {
    await prisma.$transaction(async (tx) => {
      const claimed = await tx.guardianInvite.updateMany({
        where: { id: input.inviteId, usedAt: null, revokedAt: null },
        data: { usedAt: input.now, guardianUserId: input.userId },
      });
      if (claimed.count !== 1) throw new AcceptTxConflictError('INVITE_ALREADY_USED', 'Este convite já foi utilizado.');

      const activeInTx = await tx.guardianLink.findFirst({
        where: { playerId: input.playerId, status: 'ACTIVE', revokedAt: null },
      });
      if (activeInTx) throw new AcceptTxConflictError('MONOTUTELA_CONFLICT', 'O atleta já possui um responsável legal ativo.');

      await tx.guardianLink.create({
        data: {
          guardianUserId: input.userId, playerId: input.playerId, relation: input.relationship,
          status: 'ACTIVE', confirmedAt: input.now, verificationLevel: input.verificationLevel,
        },
      });
      await tx.player.update({
        where: { id: input.playerId },
        data: { guardianGate: 'LIBERADO' },
      });
      await recordLayer1TermsAcceptance(
        { userId: input.userId, version: input.termsVersion, origin: 'INVITE', ipHash: input.ipHash, userAgent: input.userAgent },
        tx,
      );
      await recordTermsAcceptance(
        { userId: input.userId, kind: 'RESPONSAVEL', version: input.termsVersion, origin: 'INVITE', ipHash: input.ipHash, userAgent: input.userAgent },
        tx,
      );
      for (const purpose of input.purposes) {
        await tx.consentRecord.create({
          data: {
            guardianUserId: input.userId, playerId: input.playerId, purpose,
            termsVersion: input.termsVersion, grantedAt: input.now, ipHash: input.ipHash,
          },
        });
        await tx.consentEvent.create({
          data: {
            playerId: input.playerId, guardianUserId: input.userId, purpose, action: 'GRANT',
            termsVersion: input.termsVersion, contentHash: input.contentHash, ipHash: input.ipHash,
            userAgent: input.userAgent, inviteId: input.inviteId, verificationLevel: input.verificationLevel,
          },
        });
      }
      await tx.auditLog.create({
        data: {
          actorUserId: input.userId, action: 'GUARDIAN_INVITE_ACCEPTED', resourceType: 'GuardianInvite',
          resourceId: input.inviteId, ipHash: input.ipHash,
          meta: {
            playerId: input.playerId, relationship: input.relationship, purposes: input.purposes,
            termsVersion: input.termsVersion, guardianName: input.guardianName,
            guardianCpfMasked: input.cleanedCpf ? '***' : null, verificationLevel: input.verificationLevel,
          },
        },
      });
    });
    return { ok: true };
  } catch (error) {
    if (error instanceof AcceptTxConflictError) return { ok: false, error: error.code, message: error.message };
    throw error;
  }
}
