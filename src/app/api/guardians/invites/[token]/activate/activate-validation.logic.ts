export const PLACEHOLDER_GUARDIAN_PASSWORD_HASH = '$2a$10$placeholderGuardianPasswordHashAwaitingSetup';

export interface InviteForActivation {
  revokedAt: Date | null;
  expiresAt: Date;
  usedAt: Date | null;
}

export interface GuardianForActivation {
  id: string;
  passwordHash: string;
}

export type ActivationCheckResult =
  | { ok: true }
  | { ok: false; status: number; error: string; message: string };

/** Valida convite aceito e conta ainda com senha placeholder (impede sobrescrita de conta ativa). */
export function validateInviteActivation(
  invite: InviteForActivation | null,
  guardianUser: GuardianForActivation | null | undefined,
): ActivationCheckResult {
  if (!invite || invite.revokedAt) {
    return { ok: false, status: 404, error: 'INVALID_INVITE', message: 'Link inválido ou revogado.' };
  }
  if (new Date() > invite.expiresAt) {
    return { ok: false, status: 410, error: 'EXPIRED_INVITE', message: 'Este link expirou.' };
  }
  if (!invite.usedAt) {
    return {
      ok: false,
      status: 409,
      error: 'INVITE_NOT_ACCEPTED',
      message: 'Confirme primeiro a autorização do atleta menor antes de ativar a conta.',
    };
  }
  if (!guardianUser) {
    return {
      ok: false,
      status: 404,
      error: 'GUARDIAN_NOT_FOUND',
      message: 'A conta do responsável não foi localizada para ativação.',
    };
  }
  if (guardianUser.passwordHash !== PLACEHOLDER_GUARDIAN_PASSWORD_HASH) {
    return {
      ok: false,
      status: 409,
      error: 'ACCOUNT_ALREADY_ACTIVE',
      message: 'Esta conta de responsável já está ativa. Faça login com sua senha atual.',
    };
  }
  return { ok: true };
}
