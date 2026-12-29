import type { MembershipItem, UserItem } from './types';

export type AvulsosFilter =
  | 'ATLETAS_INDEPENDENTES'
  | 'RESPONSAVEIS'
  | 'TREINADORES';

export interface AvulsosGroups {
  /** Atletas independentes: contas com Player e sem vínculo ativo a clube (PlayerCT ou Membership). */
  atletasComConta: UserItem[];
  /** Responsáveis legais: contas com GuardianLink ACTIVE (independente de vínculo em academia). */
  responsaveis: UserItem[];
  /** Treinadores particulares: contas TREINADOR sem vínculo ativo a um CT. */
  treinadores: UserItem[];
  /** Total deduplicado de contas PF nos três grupos acima. */
  pfCount: number;
}

/**
 * Classifica as Contas PF nos três grupos da aba "Contas PF":
 * Atletas Independentes, Responsáveis e Treinadores Particulares.
 * Atletas vinculados a clube e staff (ADMIN / PLATAFORMA) nunca entram.
 */
export function splitAvulsos(
  users: UserItem[],
  memberships: MembershipItem[],
): AvulsosGroups {
  const plataformaIds = new Set(
    memberships
      .filter((m) => m.kind === 'PLATAFORMA' && m.status === 'ACTIVE')
      .map((m) => m.userId),
  );
  const activeCtMembers = new Set(
    memberships
      .filter((m) => Boolean(m.ctId) && m.status === 'ACTIVE')
      .map((m) => m.userId),
  );
  const treinadorVinculo = new Set(
    memberships.filter((m) => m.kind === 'TREINADOR').map((m) => m.userId),
  );
  const comCtTreinadorAtivo = new Set(
    memberships
      .filter((m) => m.kind === 'TREINADOR' && Boolean(m.ctId) && m.status === 'ACTIVE')
      .map((m) => m.userId),
  );
  const isStaff = (u: UserItem) => u.role === 'ADMIN' || plataformaIds.has(u.id);

  const atletasComConta = users.filter(
    (u) => Boolean(u.hasPlayer) && !u.hasPlayerCt && !activeCtMembers.has(u.id) && !isStaff(u),
  );
  const responsaveis = users.filter(
    (u) => Boolean(u.hasGuardianLink) && !isStaff(u),
  );
  const treinadores = users.filter(
    (u) => treinadorVinculo.has(u.id) && !comCtTreinadorAtivo.has(u.id) && !isStaff(u),
  );

  const uniquePfIds = new Set([
    ...atletasComConta.map((u) => u.id),
    ...responsaveis.map((u) => u.id),
    ...treinadores.map((u) => u.id),
  ]);

  return { atletasComConta, responsaveis, treinadores, pfCount: uniquePfIds.size };
}
