import { prisma } from '@/lib/prisma';
import { buildAdultPoolDefaults } from '@/core/access/pool';
import { handleSignupPlayerClaim } from './signup-claim.logic';

/** Garante que exista um Player CONFIRMED vinculado à conta do atleta.
 *
 * Regras (D2):
 * - Autocadastro público sempre cria Player sem vínculo de clube (`PlayerCT`).
 * - Vínculo com clube ocorre apenas via convite ou solicitação posterior em `/atleta/clubes`.
 * - Se CPF+birthDate baterem em Player PROVISIONAL existente, faz claim automático (maior)
 *   ou bloqueia (menor).
 */
export async function ensureAthletePlayer({
  userId,
  name,
  email,
  cpfRaw,
  birthDateRaw,
}: {
  userId: string;
  name: string;
  email: string | null;
  role?: 'ATLETA' | 'ATLETA_INDEPENDENTE';
  cpfRaw?: string | null;
  birthDateRaw?: string | null;
}): Promise<{ playerId: string; claimed?: boolean; claimBlocked?: boolean }> {
  const birthDate = birthDateRaw ? new Date(birthDateRaw) : null;
  if (birthDate && Number.isNaN(birthDate.getTime())) {
    throw new Error('INVALID_BIRTH_DATE');
  }

  // Claim automático quando CPF+birthDate batem Player PROVISIONAL existente.
  if (cpfRaw && birthDate) {
    const claim = await handleSignupPlayerClaim({
      userId,
      name,
      email,
      cpfRaw,
      birthDate,
    });
    if (claim.kind === 'claimed') {
      return { playerId: claim.playerId, claimed: true };
    }
    if (claim.kind === 'blocked-minor') {
      return { playerId: claim.playerId, claimBlocked: true };
    }
    return { playerId: claim.playerId };
  }

  const existingPlayer = await prisma.player.findFirst({
    where: { userId },
    select: { id: true },
  });
  if (existingPlayer) {
    return { playerId: existingPlayer.id };
  }

  const player = await prisma.player.create({
    data: {
      name,
      email,
      userId,
      createdByUserId: userId,
      identityStatus: 'CONFIRMED',
      ...(birthDate ? { birthDate } : {}),
      ...buildAdultPoolDefaults(birthDate),
    },
    select: { id: true },
  });

  return { playerId: player.id };
}
