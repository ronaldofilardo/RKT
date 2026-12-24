import type { PrismaClient } from '@prisma/client';
import { isMinor } from '@/core/access/age';
import { ApiError } from '@/lib/errors';
import { isAvulsoPlayer } from './spectator-share-minor-gate.logic';

type DbClient = PrismaClient | Parameters<Parameters<PrismaClient['$transaction']>[0]>[0];

export interface CreateMatchEcaInput {
  visibility?: string | null;
  eventScope?: string | null;
  isPublicTemplate?: boolean | null;
  playerIds: (string | null | undefined)[];
  now?: Date;
}

/**
 * Guard ECA Digital server-side para criação de partidas (`createMatch`).
 * - Atleta avulso (`PROVISIONAL` sem `birthDate`) nunca pode ficar em `PUBLIC`.
 * - Menores (`isMinor` ou `AGUARDANDO_RESPONSAVEL`) exigem `ConsentRecord` `BROADCAST` ativo
 *   para `PUBLIC` e `CIRCLE` (nunca aceita `guardianGate === 'LIBERADO'` como bypass).
 */
export async function assertCreateMatchEcaGuards(
  client: DbClient,
  input: CreateMatchEcaInput,
): Promise<void> {
  const isPublic =
    input.visibility === 'PUBLIC' ||
    input.eventScope === 'PUBLIC' ||
    Boolean(input.isPublicTemplate);
  const isCircle = input.visibility === 'CIRCLE';
  if (!isPublic && !isCircle) return;

  const ids = Array.from(
    new Set(input.playerIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)),
  );
  if (ids.length === 0 || typeof client.player?.findMany !== 'function') return;

  const players = await client.player.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, birthDate: true, identityStatus: true, guardianGate: true },
  });

  if (isPublic && players.some((p) => isAvulsoPlayer(p))) {
    throw new ApiError(
      'AVULSO_CANNOT_BE_PUBLIC',
      { visibility: input.visibility ?? null },
      403,
      'Partidas com atleta avulso não podem ser públicas. Use modo Círculo ou Privada.',
    );
  }

  const now = input.now ?? new Date();
  const protectedMinors = players.filter((p) => {
    if (isCircle && isAvulsoPlayer(p)) return false;
    return isMinor(p.birthDate ?? null, now) || p.guardianGate === 'AGUARDANDO_RESPONSAVEL';
  });
  if (protectedMinors.length === 0) return;

  const consents = await client.consentRecord.findMany({
    where: {
      playerId: { in: protectedMinors.map((p) => p.id) },
      purpose: 'BROADCAST',
      revokedAt: null,
    },
    select: { playerId: true },
  });
  const consented = new Set(consents.map((c) => c.playerId));
  const blocked = protectedMinors.find((p) => !consented.has(p.id));
  if (!blocked) return;

  throw new ApiError(
    isPublic ? 'CONSENT_REQUIRED' : 'MINOR_BROADCAST_NOT_CONSENTED',
    { playerId: blocked.id, purpose: 'BROADCAST' },
    403,
    `Atleta menor (${blocked.name || 'Menor'}) exige consentimento ativo de transmissão (BROADCAST) do responsável.`,
  );
}
