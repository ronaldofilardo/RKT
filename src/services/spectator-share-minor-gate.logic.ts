import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import { isAvulsoAthlete } from '@/core/athlete/athlete-kind';

export interface PlayerBirthDateRef {
  id: string;
  birthDate: Date | string | null;
  identityStatus?: string | null;
  userId?: string | null;
}

export function isAvulsoPlayer(player: Pick<PlayerBirthDateRef, 'birthDate' | 'identityStatus' | 'userId'>): boolean {
  return isAvulsoAthlete(player);
}

/**
 * Retorna os IDs dos atletas menores (ou sem data de nascimento válida)
 * que NÃO possuem consentimento ativo de transmissão (BROADCAST).
 * Em partidas no modo `CIRCLE`, atletas avulsos (`PROVISIONAL` sem `birthDate`)
 * são permitidos pois aparecem anonimizados para todos os espectadores.
 */
export async function resolveBlockedMinorPlayerIds(
  players: readonly PlayerBirthDateRef[],
  now = new Date(),
  visibility?: string | null,
): Promise<string[]> {
  const allowAvulso = visibility === 'CIRCLE';
  const minorIds = players
    .filter((p) => !(allowAvulso && isAvulsoPlayer(p)))
    .filter((p) => isMinor(p.birthDate ? new Date(p.birthDate) : null, now))
    .map((p) => p.id);

  if (minorIds.length === 0) return [];

  const consents = await prisma.consentRecord.findMany({
    where: {
      playerId: { in: minorIds },
      purpose: 'BROADCAST',
      revokedAt: null,
    },
    select: { playerId: true },
  });

  const consentedPlayerIds = new Set(consents.map((c) => c.playerId));
  return minorIds.filter((id) => !consentedPlayerIds.has(id));
}

/**
 * Consulta no banco os IDs bloqueados para transmissão dentre os atletas informados.
 */
export async function getBlockedMinorPlayerIds(
  playerIds: readonly string[],
  now = new Date(),
  visibility?: string | null,
): Promise<string[]> {
  if (playerIds.length === 0) return [];
  const players = await prisma.player.findMany({
    where: { id: { in: [...playerIds] } },
    select: { id: true, birthDate: true, identityStatus: true, userId: true },
  });
  return resolveBlockedMinorPlayerIds(players, now, visibility);
}

/**
 * Valida se todos os atletas menores participantes de uma partida possuem
 * consentimento ativo para transmissão/compartilhamento (BROADCAST).
 * Em `CIRCLE`, atletas avulsos (`PROVISIONAL` sem `birthDate`) não bloqueiam.
 */
export async function canShareMatchWithMinors(
  matchId: string,
  now = new Date(),
  visibility?: string | null,
): Promise<boolean> {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    select: {
      visibility: true,
      player1: { select: { id: true, birthDate: true, identityStatus: true, userId: true } },
      player2: { select: { id: true, birthDate: true, identityStatus: true, userId: true } },
      player1Partner: { select: { id: true, birthDate: true, identityStatus: true, userId: true } },
      player2Partner: { select: { id: true, birthDate: true, identityStatus: true, userId: true } },
    },
  });
  if (!match) return true;

  const effectiveVisibility = visibility ?? match.visibility;
  const players = [match.player1, match.player2, match.player1Partner, match.player2Partner].filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  );
  const blockedIds = await resolveBlockedMinorPlayerIds(players, now, effectiveVisibility);
  return blockedIds.length === 0;
}
