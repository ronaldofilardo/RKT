import type { Prisma } from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import type { StaffIndicationInput } from '@/schemas/guardian';

const INVITE_TTL_DAYS = 7;

/** URL pública do convite (token só é válido após persistido em `coach_invitation_tokens`). */
export function coachInviteUrl(token: string): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
  return `${base}/signup?perfil=TREINADOR&convite=${encodeURIComponent(token)}`;
}

export async function issueCoachInvite(
  tx: Prisma.TransactionClient,
  input: { guardianUserId: string; playerId: string; indication: StaffIndicationInput },
): Promise<{ kind: 'EXTERNAL_COACH'; inviteId: string; inviteUrl: string }> {
  const { guardianUserId, playerId, indication } = input;
  const token = randomBytes(32).toString('base64url');
  const invite = await tx.coachInvitationToken.create({
    data: {
      guardianUserId,
      playerId,
      coachName: indication.coachName ?? null,
      coachPhone: indication.coachPhone ?? null,
      tokenHash: createHash('sha256').update(token).digest('hex'),
      expiresAt: new Date(Date.now() + INVITE_TTL_DAYS * 86_400_000),
    },
    select: { id: true },
  });
  return { kind: 'EXTERNAL_COACH', inviteId: invite.id, inviteUrl: coachInviteUrl(token) };
}
