import { z } from 'zod';
import { prisma } from '@/lib/prisma';

export const MatchPutBodySchema = z.object({
  version: z.number().int().nonnegative().optional(),
  nickname: z.string().max(120).nullable().optional(),
  sportType: z.string().max(40).optional(),
  courtType: z.string().max(40).nullable().optional(),
  visibility: z.string().max(40).optional(),
  openForAnnotation: z.boolean().optional(),
  scheduledAt: z.string().nullable().optional(),
  initialServerId: z.string().nullable().optional(),
  tournamentName: z.string().max(200).nullable().optional(),
  clubName: z.string().max(200).nullable().optional(),
  category: z.string().max(100).nullable().optional(),
  roundName: z.string().max(100).nullable().optional(),
  round: z.string().max(100).nullable().optional(),
  bracketType: z.string().max(60).nullable().optional(),
  temperature: z.number().nullable().optional(),
  humidity: z.number().nullable().optional(),
  details: z.string().max(2000).nullable().optional(),
}).passthrough();

export async function canEditMatch(
  match: { createdByUserId: string | null; ctId: string | null; sourceMatch?: { ctId: string | null } | null },
  currentUserId: string,
  matchId: string,
): Promise<boolean> {
  if (match.createdByUserId === currentUserId) return true;
  const gestorMemberships = await prisma.membership.findMany({
    where: { userId: currentUserId, kind: 'GESTOR', status: 'ACTIVE' },
    select: { ctId: true },
  });
  const gestorCtIds = gestorMemberships.map((m) => m.ctId).filter((cid): cid is string => Boolean(cid));
  if (gestorCtIds.length === 0) return false;
  const directCtId = match.ctId ?? match.sourceMatch?.ctId ?? null;
  if (directCtId) return gestorCtIds.includes(directCtId);

  const matchWithPlayers = await prisma.match.findFirst({
    where: { id: matchId },
    select: {
      player1: { select: { playerCts: { where: { ctId: { in: gestorCtIds }, status: 'ACTIVE' }, select: { id: true } } } },
      player2: { select: { playerCts: { where: { ctId: { in: gestorCtIds }, status: 'ACTIVE' }, select: { id: true } } } },
      player1Partner: { select: { playerCts: { where: { ctId: { in: gestorCtIds }, status: 'ACTIVE' }, select: { id: true } } } },
      player2Partner: { select: { playerCts: { where: { ctId: { in: gestorCtIds }, status: 'ACTIVE' }, select: { id: true } } } },
    },
  });
  if (!matchWithPlayers) return false;
  return (
    (matchWithPlayers.player1?.playerCts?.length ?? 0) > 0 ||
    (matchWithPlayers.player2?.playerCts?.length ?? 0) > 0 ||
    (matchWithPlayers.player1Partner?.playerCts?.length ?? 0) > 0 ||
    (matchWithPlayers.player2Partner?.playerCts?.length ?? 0) > 0
  );
}

function stripPlayerPii(player: unknown): unknown {
  if (!player || typeof player !== 'object') return player;
  const { cpf: _cpf, cpfHash: _cpfHash, email: _email, birthDate: _birthDate, ...safe } = player as Record<string, unknown>;
  return safe;
}

export function sanitizeUpdatedMatchResponse(updated: Record<string, unknown>): Record<string, unknown> {
  return {
    ...updated,
    ...(updated.player1 ? { player1: stripPlayerPii(updated.player1) } : {}),
    ...(updated.player2 ? { player2: stripPlayerPii(updated.player2) } : {}),
  };
}
