import { isMinor } from './age';
import { randomizeMinorPlayerName } from './minor-name-randomizer';
import { isAvulsoAthlete } from '@/core/athlete/athlete-kind';

export interface ResolvePlayerDisplayNameParams {
  player: {
    id: string;
    name: string;
    birthDate?: Date | string | null;
    identityStatus?: string | null;
    userId?: string | null;
  };
  matchId: string;
  isDirectlyInvolved: boolean;
  /** Quando true, atletas avulsos (PROVISIONAL sem birthDate) sempre aparecem anonimizados. */
  isSpectator?: boolean;
  now?: Date;
}

/**
 * Resolve o nome de exibição de um atleta para um visualizador:
 * - Atleta avulso (PROVISIONAL sem birthDate) para espectador -> sempre anonimizado.
 * - Se for maior de idade -> nome real.
 * - Se for menor e o visualizador estiver diretamente envolvido -> nome real.
 * - Se for menor e o visualizador NÃO estiver diretamente envolvido -> nome randomizado estável.
 */
export function resolvePlayerDisplayName(params: ResolvePlayerDisplayNameParams): string {
  const { player, matchId, isDirectlyInvolved, isSpectator = false, now = new Date() } = params;
  const birth = player.birthDate ? new Date(player.birthDate) : null;
  if (isSpectator && isAvulsoAthlete({ ...player, birthDate: birth })) {
    return randomizeMinorPlayerName(matchId, player.id);
  }
  const minor = isMinor(birth, now);

  if (!minor) {
    return player.name;
  }

  if (isDirectlyInvolved) {
    return player.name;
  }

  return randomizeMinorPlayerName(matchId, player.id);
}
