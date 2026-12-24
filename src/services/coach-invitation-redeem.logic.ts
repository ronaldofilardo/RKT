import { createHash } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { writeAuditLog } from './audit-log.service';

export function hashInviteToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export type InspectCoachInviteResult =
  | { valid: true; coachName: string | null; playerName: string }
  | { valid: false; reason: 'NOT_FOUND' | 'USED' | 'REVOKED' | 'EXPIRED' };

export async function inspectCoachInvitation(token: string): Promise<InspectCoachInviteResult> {
  const tokenHash = hashInviteToken(token);
  const invite = await prisma.coachInvitationToken.findUnique({
    where: { tokenHash },
    select: {
      coachName: true,
      expiresAt: true,
      usedAt: true,
      revokedAt: true,
      player: { select: { name: true } },
    },
  });

  if (!invite) return { valid: false, reason: 'NOT_FOUND' };
  if (invite.usedAt) return { valid: false, reason: 'USED' };
  if (invite.revokedAt) return { valid: false, reason: 'REVOKED' };
  if (invite.expiresAt.getTime() <= Date.now()) return { valid: false, reason: 'EXPIRED' };

  return { valid: true, coachName: invite.coachName, playerName: invite.player.name };
}

export type RedeemCoachInviteResult =
  | { ok: true; linkId: string; playerId: string; status: 'ACTIVE' }
  | { ok: false; status: 404 | 410; error: 'INVITE_NOT_FOUND' | 'INVITE_USED' | 'INVITE_REVOKED' | 'INVITE_EXPIRED' | 'INVITE_INVALID_OR_USED' };

async function runRedeem(
  tx: Prisma.TransactionClient,
  tokenHash: string,
  coachUserId: string,
): Promise<RedeemCoachInviteResult> {
  const invite = await tx.coachInvitationToken.findUnique({
    where: { tokenHash },
    select: { id: true, playerId: true, guardianUserId: true, usedAt: true, revokedAt: true, expiresAt: true },
  });
  if (!invite) return { ok: false, status: 404, error: 'INVITE_NOT_FOUND' };
  if (invite.usedAt) return { ok: false, status: 410, error: 'INVITE_USED' };
  if (invite.revokedAt) return { ok: false, status: 410, error: 'INVITE_REVOKED' };
  if (invite.expiresAt && invite.expiresAt.getTime() <= Date.now()) return { ok: false, status: 410, error: 'INVITE_EXPIRED' };

  const now = new Date();
  const claimed = await tx.coachInvitationToken.updateMany({
    where: { id: invite.id, usedAt: null, revokedAt: null, expiresAt: { gt: now } },
    data: { usedAt: now },
  });
  if (claimed.count !== 1) {
    return { ok: false, status: 410, error: 'INVITE_INVALID_OR_USED' };
  }

  // Decisão de produto: convite emitido pelo próprio responsável já nasce ACTIVE.
  const link = await tx.coachAthleteLink.upsert({
    where: { coachUserId_playerId: { coachUserId, playerId: invite.playerId } },
    create: {
      coachUserId,
      playerId: invite.playerId,
      status: 'ACTIVE',
      initiatedBy: 'GUARDIAN',
      respondedAt: now,
    },
    update: {
      status: 'ACTIVE',
      initiatedBy: 'GUARDIAN',
      respondedAt: now,
      endedAt: null,
    },
    select: { id: true },
  });

  await writeAuditLog(
    {
      actorUserId: coachUserId,
      action: 'COACH_INVITE_REDEEMED',
      resourceType: 'CoachInvitationToken',
      resourceId: invite.id,
      meta: { playerId: invite.playerId, guardianUserId: invite.guardianUserId, linkStatus: 'ACTIVE' },
    },
    tx,
  );

  return { ok: true, linkId: link.id, playerId: invite.playerId, status: 'ACTIVE' };
}

export async function redeemCoachInvitation(
  token: string,
  coachUserId: string,
  tx?: Prisma.TransactionClient,
): Promise<RedeemCoachInviteResult> {
  const tokenHash = hashInviteToken(token);
  if (tx) return runRedeem(tx, tokenHash, coachUserId);
  return prisma.$transaction((innerTx) => runRedeem(innerTx, tokenHash, coachUserId));
}
