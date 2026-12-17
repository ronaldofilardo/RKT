import { getProfiles } from '@/core/access';
import { ApiError } from '@/lib/errors';
import type { RLSUser } from '@/lib/rls-context';
import { getActor } from '@/services/accessService';

const BLOCKED_MSG = 'Atletas vinculados a um clube não podem criar novas partidas.';

function isClubAthleteBlocked(
  activeArea: string | null | undefined,
  actor: NonNullable<Awaited<ReturnType<typeof getActor>>>,
): boolean {
  if (!Array.isArray(actor.athleteCtIds) || actor.athleteCtIds.length === 0) return false;
  if (activeArea === 'ATLETA') return true;
  if (activeArea) return false;
  const profiles = getProfiles(actor);
  return !profiles.some(
    (p) => p === 'GESTOR' || p === 'TREINADOR' || p === 'ADMIN' || p === 'SUPORTE' || p === 'OPERACIONAL',
  );
}

/**
 * Atleta vinculado a um clube (`athleteCtIds.length > 0`) não pode criar partidas novas
 * na área `ATLETA`. Mantém permissão para anotar cartazes do pool (`sourceMatchId`) e
 * para criar partidas quando alternar para área de Treinador/Gestor.
 */
export async function assertCanCreateMatch(
  user: RLSUser | null | undefined,
  input: { sourceMatchId?: string | null },
): Promise<void> {
  if (!user?.id || input.sourceMatchId) return;

  const actor = await Promise.resolve(getActor(user.id)).catch(() => null);
  if (!actor) return;

  if (isClubAthleteBlocked(user.activeArea, actor)) {
    throw new ApiError('CLUB_ATHLETE_CANNOT_CREATE_MATCH', { activeArea: user.activeArea ?? null }, 403, BLOCKED_MSG);
  }
}
