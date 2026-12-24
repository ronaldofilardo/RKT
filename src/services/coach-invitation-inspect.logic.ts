import { createHash } from 'node:crypto';
import { prisma } from '@/lib/prisma';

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
