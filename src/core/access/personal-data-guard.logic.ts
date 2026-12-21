export interface PersonalDataActorLike {
  memberships?: ReadonlyArray<{
    kind?: string;
    preset?: string | null;
    status?: string;
  }>;
}

export function isAdminOrSuporteActor(
  actor: PersonalDataActorLike | null | undefined,
  role?: string | null,
): boolean {
  if (role === 'ADMIN') return true;
  const memberships = actor?.memberships ?? [];
  return memberships.some(
    (m) =>
      m.status === 'ACTIVE'
      && m.kind === 'PLATAFORMA'
      && (m.preset === 'ADMIN' || m.preset === 'SUPORTE'),
  );
}

export interface SelfAnonymizeCheckInput {
  isAdminOrSuporte: boolean;
  isMinorAthlete: boolean;
  isClubOnly?: boolean;
  hasActiveGestorCt: boolean;
  hasActiveGuardianLink: boolean;
}

export type SelfAnonymizeDecision =
  | { allowed: true }
  | { allowed: false; status: 403 | 409; message: string };

export function canSelfAnonymize(input: SelfAnonymizeCheckInput): SelfAnonymizeDecision {
  if (input.isAdminOrSuporte) {
    return {
      allowed: false,
      status: 403,
      message: 'Contas administrativas ou de suporte não podem ser encerradas por aqui.',
    };
  }
  if (input.isMinorAthlete) {
    return {
      allowed: false,
      status: 403,
      message: 'Atletas menores de 18 anos não podem encerrar a conta diretamente.',
    };
  }
  if (input.isClubOnly) {
    return {
      allowed: false,
      status: 403,
      message: 'Contas vinculadas somente a clube devem solicitar desvinculação ao gestor ou suporte.',
    };
  }
  if (input.hasActiveGestorCt) {
    return {
      allowed: false,
      status: 409,
      message: 'Gestores com clube ativo devem solicitar o encerramento pela aba Dados do Clube.',
    };
  }
  if (input.hasActiveGuardianLink) {
    return {
      allowed: false,
      status: 409,
      message: 'Responsáveis com dependentes menores ativos não podem encerrar a conta.',
    };
  }
  return { allowed: true };
}
