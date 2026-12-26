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

export type SelfAnonymizeBlockReason =
  | 'ADMIN_OR_SUPORTE'
  | 'MINOR_ATHLETE'
  | 'CLUB_ONLY_REQUIRES_UNLINK'
  | 'GESTOR_HAS_ACTIVE_CT'
  | 'GUARDIAN_REQUIRES_HANDOFF';

export type SelfAnonymizeDecision =
  | { allowed: true }
  | { allowed: false; status: 403 | 409; reason: SelfAnonymizeBlockReason; message: string };

export function canSelfAnonymize(input: SelfAnonymizeCheckInput): SelfAnonymizeDecision {
  if (input.isAdminOrSuporte) {
    return {
      allowed: false,
      status: 403,
      reason: 'ADMIN_OR_SUPORTE',
      message: 'Contas administrativas ou de suporte não podem ser encerradas por aqui.',
    };
  }
  if (input.isMinorAthlete) {
    return {
      allowed: false,
      status: 403,
      reason: 'MINOR_ATHLETE',
      message: 'Atletas menores de 18 anos não podem encerrar a conta diretamente.',
    };
  }
  if (input.isClubOnly) {
    return {
      allowed: false,
      status: 403,
      reason: 'CLUB_ONLY_REQUIRES_UNLINK',
      message: 'Contas vinculadas somente a academia devem solicitar desvinculação ao gestor.',
    };
  }
  if (input.hasActiveGestorCt) {
    return {
      allowed: false,
      status: 409,
      reason: 'GESTOR_HAS_ACTIVE_CT',
      message: 'Gestores com academia ativa devem solicitar o encerramento pela aba Dados do Clube.',
    };
  }
  if (input.hasActiveGuardianLink) {
    return {
      allowed: false,
      status: 409,
      reason: 'GUARDIAN_REQUIRES_HANDOFF',
      message: 'Responsáveis com dependentes menores ativos devem transferir ou encerrar a tutela antes.',
    };
  }
  return { allowed: true };
}
