import { createHash, randomBytes } from 'crypto';
import type { Prisma } from '@prisma/client';

const HANDOFF_INVITE_TTL_DAYS = 7;

export interface GuardianHandoffSuccessor {
  name?: string;
  cpf?: string;
  contact?: string;
}

function createInviteTokenAndHash() {
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const codeHash = createHash('sha256').update(randomBytes(6).toString('hex')).digest('hex');
  return { token, tokenHash, codeHash };
}

export async function createSuccessorHandoffInvite(
  tx: Prisma.TransactionClient,
  params: { playerId: string; actorUserId: string; successor: GuardianHandoffSuccessor },
  now: Date,
): Promise<{ inviteId: string; inviteToken: string; inviteExpiresAt: Date }> {
  const { token, tokenHash, codeHash } = createInviteTokenAndHash();
  const inviteExpiresAt = new Date(now.getTime() + HANDOFF_INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
  const cleanedCpf = params.successor.cpf ? params.successor.cpf.replace(/\D/g, '') : null;
  const created = await tx.guardianInvite.create({
    data: {
      playerId: params.playerId,
      createdByUserId: params.actorUserId,
      createdByKind: 'RESPONSAVEL',
      preGuardianName: params.successor.name ?? null,
      preGuardianCpf: cleanedCpf,
      preGuardianContact: params.successor.contact ?? null,
      tokenHash,
      codeHash,
      expiresAt: inviteExpiresAt,
    },
    select: { id: true },
  });
  return { inviteId: created.id, inviteToken: token, inviteExpiresAt };
}
