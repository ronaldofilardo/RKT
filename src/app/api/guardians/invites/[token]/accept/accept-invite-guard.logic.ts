import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function loadAndGuardGuardianInvite(
  tokenHash: string,
  sessionUserId?: string,
) {
  const invite = await prisma.guardianInvite.findUnique({
    where: { tokenHash },
    include: { player: { select: { id: true, userId: true, name: true } } },
  });
  if (!invite || invite.revokedAt || invite.usedAt) {
    return { ok: false as const, response: NextResponse.json({ error: 'INVALID_INVITE', message: 'Convite inválido ou expirado.' }, { status: 404 }) };
  }
  if (new Date() > invite.expiresAt) {
    return { ok: false as const, response: NextResponse.json({ error: 'EXPIRED_INVITE', message: 'Este convite expirou.' }, { status: 410 }) };
  }
  if (sessionUserId && invite.player.userId === sessionUserId) {
    return { ok: false as const, response: NextResponse.json({ error: 'SELF_GUARDIAN_PROHIBITED', message: 'O atleta não pode ser seu próprio responsável.' }, { status: 403 }) };
  }
  const activeLink = await prisma.guardianLink.findFirst({
    where: { playerId: invite.playerId, status: 'ACTIVE', revokedAt: null },
  });
  if (activeLink) {
    return { ok: false as const, response: NextResponse.json({ error: 'MONOTUTELA_CONFLICT', message: 'O atleta já possui um responsável legal ativo.' }, { status: 409 }) };
  }
  return { ok: true as const, invite };
}
