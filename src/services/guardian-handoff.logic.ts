import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import { notifyMinorWithoutGuardian } from './guardian-handoff-notify.logic';
import { createSuccessorHandoffInvite, type GuardianHandoffSuccessor } from './guardian-handoff-invite.logic';

export interface GuardianHandoffInput {
  linkId: string;
  actorUserId: string;
  successor?: GuardianHandoffSuccessor | null;
}

export interface GuardianHandoffResult {
  playerId: string;
  linkRevoked: boolean;
  inviteToken: string | null;
  inviteExpiresAt: Date | null;
  notifiedCount: number;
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
    const created = await createSuccessorHandoffInvite(
      tx,
      { playerId: link.player.id, actorUserId: input.actorUserId, successor: input.successor },
      now,
    );
    inviteId = created.inviteId;
    inviteToken = created.inviteToken;
    inviteExpiresAt = created.inviteExpiresAt;
  }

  const notifiedCount = minor
    ? await notifyMinorWithoutGuardian(tx, { playerId: link.player.id, playerName: link.player.name, handoffInviteId: inviteId }, now)
    : 0;

  return { playerId: link.player.id, linkRevoked: true, inviteToken, inviteExpiresAt, notifiedCount };
}

export async function runGuardianHandoffTransaction(input: GuardianHandoffInput): Promise<GuardianHandoffResult> {
  return prisma.$transaction((tx) => executeGuardianHandoff(tx, input));
}
