import { prisma } from '@/lib/prisma';
import type { Actor } from '@/core/access';

export interface MatchDeleteScopeTarget {
  createdByUserId: string | null;
  ctId: string | null;
  player1Id: string;
  player2Id: string;
  player1PartnerId: string | null;
  player2PartnerId: string | null;
  sourceMatch?: { ctId: string | null } | null;
}

/** Verifica se o ator é gestor ativo do CT associado à partida ou aos seus participantes. */
export async function isGestorOfMatch(
  actor: Actor | undefined,
  match: MatchDeleteScopeTarget,
): Promise<boolean> {
  const gestorCtIds = (actor?.memberships ?? [])
    .filter((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE')
    .map((m) => m.ctId)
    .filter((ctId): ctId is string => Boolean(ctId));
  if (gestorCtIds.length === 0) return false;
  if (match.ctId && gestorCtIds.includes(match.ctId)) return true;
  if (match.sourceMatch?.ctId && gestorCtIds.includes(match.sourceMatch.ctId)) return true;

  if (match.createdByUserId) {
    const creatorMembership = await prisma.membership.findFirst({
      where: { userId: match.createdByUserId, ctId: { in: gestorCtIds }, status: 'ACTIVE' },
      select: { id: true },
    });
    if (creatorMembership) return true;
  }

  const playerIds = [
    match.player1Id,
    match.player2Id,
    match.player1PartnerId,
    match.player2PartnerId,
  ].filter((pid): pid is string => Boolean(pid));
  if (playerIds.length === 0) return false;

  const clubPlayer = await prisma.playerCT.findFirst({
    where: { playerId: { in: playerIds }, ctId: { in: gestorCtIds }, status: 'ACTIVE' },
    select: { id: true },
  });
  return Boolean(clubPlayer);
}
