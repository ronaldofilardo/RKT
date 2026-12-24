import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';

export interface PlayerBirthDateRef {
  id: string;
  birthDate: Date | string | null;
}

/**
 * Retorna os IDs dos atletas menores (ou sem data de nascimento válida)
 * que NÃO possuem consentimento ativo de transmissão (BROADCAST).
 */
export async function resolveBlockedMinorPlayerIds(
  players: readonly PlayerBirthDateRef[],
  now = new Date(),
): Promise<string[]> {
  const minorIds = players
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
): Promise<string[]> {
  if (playerIds.length === 0) return [];
  const players = await prisma.player.findMany({
    where: { id: { in: [...playerIds] } },
    select: { id: true, birthDate: true },
  });
  return resolveBlockedMinorPlayerIds(players, now);
}

/**
 * Valida se todos os atletas menores participantes de uma partida possuem
 * consentimento ativo para transmissão/compartilhamento (BROADCAST).
 */
export async function canShareMatchWithMinors(matchId: string, now = new Date()): Promise<boolean> {
  const match = await prisma.match.findUnique({
    where: { id: matchId },
    select: {
      player1: { select: { id: true, birthDate: true } },
      player2: { select: { id: true, birthDate: true } },
      player1Partner: { select: { id: true, birthDate: true } },
      player2Partner: { select: { id: true, birthDate: true } },
    },
  });
  if (!match) return true;

  const players = [match.player1, match.player2, match.player1Partner, match.player2Partner].filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  );
  const blockedIds = await resolveBlockedMinorPlayerIds(players, now);
  return blockedIds.length === 0;
}
