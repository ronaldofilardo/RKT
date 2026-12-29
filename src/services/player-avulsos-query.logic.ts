import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

const AVULSO_LIST_SELECT = {
  id: true,
  name: true,
  gender: true,
  age: true,
  birthDate: true,
  dominance: true,
  backhand: true,
  ranking: true,
  rankings: true,
  club: true,
  clubId: true,
  city: true,
  state: true,
  createdAt: true,
  createdByUserId: true,
  nickname: true,
  cpfLast2: true,
  identityStatus: true,
  userId: true,
  user: { select: { mustChangePassword: true } },
  playerCts: { select: { ctId: true } },
} as const;

export interface ListCreatorAvulsosParams {
  userId: string;
  athletePlayerId?: string | null;
  includeSelf?: boolean;
  q?: string | null;
  cursor?: string | null;
  limit?: number;
}

/**
 * Carteira privada de Atletas Avulsos do criador (PROVISIONAL, sem conta, não mesclados).
 * Respeita D1=B: assim que o atleta vira CONFIRMED/userId != null, sai desta lista.
 * Quando `includeSelf` é true, inclui o próprio Player do Atleta Independente para autoseleção em /match/new.
 */
export async function listCreatorAvulsos({
  userId,
  athletePlayerId,
  includeSelf = false,
  q,
  cursor,
  limit = 50,
}: ListCreatorAvulsosParams) {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const avulsoFilter: Prisma.PlayerWhereInput = {
    createdByUserId: userId,
    identityStatus: 'PROVISIONAL',
    userId: null,
    mergedIntoId: null,
  };

  const scopeFilter: Prisma.PlayerWhereInput =
    includeSelf && athletePlayerId
      ? { OR: [{ id: athletePlayerId, mergedIntoId: null }, avulsoFilter] }
      : avulsoFilter;

  const where: Prisma.PlayerWhereInput = q?.trim()
    ? { AND: [scopeFilter, { name: { contains: q.trim(), mode: 'insensitive' } }] }
    : scopeFilter;

  return prisma.player.findMany({
    take: safeLimit,
    ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
    where,
    select: AVULSO_LIST_SELECT,
    orderBy: { name: 'asc' },
  });
}
