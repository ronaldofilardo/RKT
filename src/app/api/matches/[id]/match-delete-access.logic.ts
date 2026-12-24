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

/**
 * Verifica se o ator é gestor ativo do CT associado à partida ou aos seus participantes
 * (incluindo vínculos históricos SUSPENDED/INACTIVE/ENDED listados no painel do gestor).
 * Retorna o ctId que concedeu acesso ou null.
 */
export async function resolveGestorCtIdForMatch(
  actor: Actor | undefined,
  match: MatchDeleteScopeTarget,
): Promise<string | null> {
  const gestorCtIds = (actor?.memberships ?? [])
    .filter((m) => m.kind === 'GESTOR' && m.status === 'ACTIVE')
    .map((m) => m.ctId)
    .filter((ctId): ctId is string => Boolean(ctId));
  if (gestorCtIds.length === 0) return null;
  if (match.ctId && gestorCtIds.includes(match.ctId)) return match.ctId;
  if (match.sourceMatch?.ctId && gestorCtIds.includes(match.sourceMatch.ctId)) return match.sourceMatch.ctId;

  if (match.createdByUserId) {
    const creatorMembership = await prisma.membership.findFirst({
      where: { userId: match.createdByUserId, ctId: { in: gestorCtIds }, status: { in: ['ACTIVE', 'SUSPENDED', 'ENDED'] } },
      select: { ctId: true },
    });
    if (creatorMembership?.ctId) return creatorMembership.ctId;
  }

  const playerIds = [
    match.player1Id,
    match.player2Id,
    match.player1PartnerId,
    match.player2PartnerId,
  ].filter((pid): pid is string => Boolean(pid));
  if (playerIds.length === 0) return null;

  const clubPlayer = await prisma.playerCT.findFirst({
    where: { playerId: { in: playerIds }, ctId: { in: gestorCtIds }, status: { in: ['ACTIVE', 'INACTIVE', 'ENDED'] } },
    select: { ctId: true },
  });
  return clubPlayer?.ctId ?? null;
}

/** Verifica se o ator é gestor ativo do CT associado à partida ou aos seus participantes. */
export async function isGestorOfMatch(
  actor: Actor | undefined,
  match: MatchDeleteScopeTarget,
): Promise<boolean> {
  return Boolean(await resolveGestorCtIdForMatch(actor, match));
}
