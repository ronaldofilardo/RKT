import type { ExternalAthlete, MembershipItem, UserItem } from './types';

export type AvulsosFilter =
  | 'ATLETAS_INDEPENDENTES'
  | 'ATLETAS_AVULSOS'
  | 'TREINADORES'
  | 'ANOTADORES';

export interface AvulsosGroups {
  /** Atletas avulsos cadastrados em partidas sem conta no sistema (aba Externos). */
  atletas: ExternalAthlete[];
  /** Atletas independentes: contas de usuário com Player e sem vínculo ativo a clube (PlayerCT). */
  atletasComConta: UserItem[];
  /** Treinadores particulares: contas TREINADOR sem vínculo ativo a um CT. */
  treinadores: UserItem[];
  /** Anotadores/contas sem vínculo a CT e sem perfil de atleta. */
  espectadores: UserItem[];
}

export function readInitialAvulsosFilter(): AvulsosFilter {
  if (typeof window === 'undefined') return 'ATLETAS_INDEPENDENTES';
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('tab') ?? params.get('module');
  return raw === 'externos' ? 'ATLETAS_AVULSOS' : 'ATLETAS_INDEPENDENTES';
}

/**
 * Separa as contas avulsas nos três grupos filtrados pelos cards da aba
 * "Contas Avulsas". Contas de atleta são excluídas dos espectadores e os
 * administradores nunca entram em nenhuma lista.
 */
export function splitAvulsos(
  athletes: ExternalAthlete[],
  users: UserItem[],
  memberships: MembershipItem[],
): AvulsosGroups {
  const comVinculo = new Set(memberships.map((m) => m.userId));
  const treinadorVinculo = new Set(
    memberships.filter((m) => m.kind === 'TREINADOR').map((m) => m.userId),
  );
  const comCtAtivo = new Set(
    memberships
      .filter((m) => m.kind === 'TREINADOR' && m.ctId && m.status === 'ACTIVE')
      .map((m) => m.userId),
  );
  const isStaff = (u: UserItem) => u.role === 'ADMIN';

  return {
    atletas: athletes,
    atletasComConta: users.filter((u) => u.hasPlayer && !u.hasPlayerCt && !isStaff(u)),
    treinadores: users.filter((u) => treinadorVinculo.has(u.id) && !comCtAtivo.has(u.id)),
    espectadores: users.filter(
      (u) => !comVinculo.has(u.id) && !u.hasPlayer && !isStaff(u),
    ),
  };
}
