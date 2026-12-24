import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import type { Actor } from '@/core/access';
import { getPlayerById } from '@/services/playerService';

export type AuthorizedPlayerResult =
  | { status: 'NOT_FOUND' }
  | { status: 'FORBIDDEN' }
  | { status: 'OK'; player: Record<string, unknown> };

function isPlatformActor(actor: Actor): boolean {
  return actor.memberships.some(
    (m) => m.kind === 'PLATAFORMA' && m.status === 'ACTIVE' && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
  );
}

function getActiveStaffCtIds(actor: Actor): string[] {
  return actor.memberships
    .filter((m) => (m.kind === 'GESTOR' || m.kind === 'TREINADOR') && m.status === 'ACTIVE' && Boolean(m.ctId))
    .map((m) => m.ctId as string);
}

function hasDirectActorAccess(player: { id: string; userId?: string | null; createdByUserId?: string | null }, actor: Actor): boolean {
  if (isPlatformActor(actor)) return true;
  if (player.userId && player.userId === actor.userId) return true;
  if (player.createdByUserId && player.createdByUserId === actor.userId) return true;
  if (actor.guardianOfPlayerIds.includes(player.id)) return true;
  return false;
}

async function hasLinkedRelationship(playerId: string, actor: Actor): Promise<boolean> {
  const staffCtIds = getActiveStaffCtIds(actor);
  if (staffCtIds.length > 0 && typeof prisma.playerCT?.findFirst === 'function') {
    const ctLink = await prisma.playerCT.findFirst({
      where: { playerId, ctId: { in: staffCtIds }, status: 'ACTIVE' },
      select: { id: true },
    });
    if (ctLink) return true;
  }
  if (typeof prisma.coachAthleteLink?.findFirst === 'function') {
    const coachLink = await prisma.coachAthleteLink.findFirst({
      where: { playerId, coachUserId: actor.userId, status: 'ACTIVE' },
      select: { id: true },
    });
    if (coachLink) return true;
  }
  return false;
}

function toPublicPoolProjection(player: Record<string, unknown>): Record<string, unknown> {
  return {
    id: player.id,
    nickname: player.nickname ?? null,
    gender: player.gender ?? null,
    dominance: player.dominance ?? null,
    backhand: player.backhand ?? null,
    ranking: player.ranking ?? null,
    rankings: player.rankings ?? null,
    poolVisible: true,
  };
}

export async function getAuthorizedPlayerById(id: string, actor: Actor): Promise<AuthorizedPlayerResult> {
  const player = await getPlayerById(id);
  if (!player) return { status: 'NOT_FOUND' };

  if (hasDirectActorAccess(player, actor)) {
    return { status: 'OK', player: player as unknown as Record<string, unknown> };
  }
  if (await hasLinkedRelationship(player.id, actor)) {
    return { status: 'OK', player: player as unknown as Record<string, unknown> };
  }
  if (player.poolVisible && !isMinor(player.birthDate ?? null)) {
    return { status: 'OK', player: toPublicPoolProjection(player as unknown as Record<string, unknown>) };
  }
  return { status: 'FORBIDDEN' };
}
