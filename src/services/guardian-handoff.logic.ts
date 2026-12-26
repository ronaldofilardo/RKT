import { createHash, randomBytes } from 'crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import { notifyMinorWithoutGuardian } from './guardian-handoff-notify.logic';

const HANDOFF_INVITE_TTL_DAYS = 7;

export interface GuardianHandoffInput {
  linkId: string;
  actorUserId: string;
  successor?: { name?: string; cpf?: string; contact?: string } | null;
}

export interface GuardianHandoffResult {
  playerId: string;
  linkRevoked: boolean;
  inviteToken: string | null;
  inviteExpiresAt: Date | null;
  notifiedCount: number;
}

function createInviteTokenAndHash() {
  const token = randomBytes(32).toString('hex');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const codeHash = createHash('sha256').update(randomBytes(6).toString('hex')).digest('hex');
  return { token, tokenHash, codeHash };
}

/**
 * Executa a saída segura de um responsável legal (com ou sem indicação de sucessor).
 * Bloqueia acesso do menor (AGUARDANDO_RESPONSAVEL + bumpSessionVersion), revoga
 * consentimentos (respeitando corte pós-partida para IN_PROGRESS no broadcast) e
 * notifica gestores/treinadores vinculados.
 */
export async function executeGuardianHandoff(
  tx: Prisma.TransactionClient,
  input: GuardianHandoffInput,
  now: Date = new Date(),
): Promise<GuardianHandoffResult> {
  const link = await tx.guardianLink.findUnique({
    where: { id: input.linkId },
    include: { player: { select: { id: true, name: true, userId: true, birthDate: true } } },
  });
  if (!link) throw new Error('LINK_NOT_FOUND');

  await tx.guardianLink.update({
    where: { id: link.id },
    data: { status: 'REVOKED', revokedAt: now },
  });

  const minor = isMinor(link.player.birthDate ?? null, now);
  if (minor) {
    await tx.player.update({
      where: { id: link.player.id },
      data: { guardianGate: 'AGUARDANDO_RESPONSAVEL', poolVisible: false },
    });
    if (link.player.userId) {
      await tx.user.update({
        where: { id: link.player.userId },
        data: { sessionVersion: { increment: 1 } },
      });
    }
  }

  await tx.consentRecord.updateMany({
    where: { playerId: link.player.id, guardianUserId: link.guardianUserId, revokedAt: null },
    data: { revokedAt: now },
  });

  let inviteToken: string | null = null;
  let inviteId: string | null = null;
  let inviteExpiresAt: Date | null = null;

  if (input.successor) {
    const { token, tokenHash, codeHash } = createInviteTokenAndHash();
    inviteExpiresAt = new Date(now.getTime() + HANDOFF_INVITE_TTL_DAYS * 24 * 60 * 60 * 1000);
    const cleanedCpf = input.successor.cpf ? input.successor.cpf.replace(/\D/g, '') : null;
    const created = await tx.guardianInvite.create({
      data: {
        playerId: link.player.id,
        createdByUserId: input.actorUserId,
        createdByKind: 'RESPONSAVEL',
        preGuardianName: input.successor.name ?? null,
        preGuardianCpf: cleanedCpf,
        preGuardianContact: input.successor.contact ?? null,
        tokenHash,
        codeHash,
        expiresAt: inviteExpiresAt,
      },
      select: { id: true },
    });
    inviteId = created.id;
    inviteToken = token;
  }

  const notifiedCount = minor
    ? await notifyMinorWithoutGuardian(tx, { playerId: link.player.id, playerName: link.player.name, handoffInviteId: inviteId }, now)
    : 0;

  return { playerId: link.player.id, linkRevoked: true, inviteToken, inviteExpiresAt, notifiedCount };
}

export async function runGuardianHandoffTransaction(input: GuardianHandoffInput): Promise<GuardianHandoffResult> {
  return prisma.$transaction((tx) => executeGuardianHandoff(tx, input));
}
