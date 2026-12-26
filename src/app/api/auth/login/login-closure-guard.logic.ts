import { isMinor } from '@/core/access/age';
import { resolveAccountClosureState } from '@/domain/account-closure-grace-rules';
import { anonymizeUserAndPlayer } from '@/core/access/user-anonymize.logic';
import type { AuthUser } from './authenticate-select.logic';

export type LoginClosureCheck =
  | { blocked: false; inClosureGrace: boolean }
  | { blocked: true; reason: 'USER_INACTIVE' | 'MINOR_AWAITING_GUARDIAN'; message: string };

/**
 * Avalia bloqueio de menor sem responsável e carência de encerramento (zero cron).
 * Se a carência de 7 dias já venceu, dispara anonimização lazy idempotente.
 */
export async function checkLoginClosureGuard(
  user: AuthUser,
  now: Date = new Date(),
): Promise<LoginClosureCheck> {
  const closureState = resolveAccountClosureState(
    {
      isActive: user.isActive,
      deletionRequestedAt: user.deletionRequestedAt,
      deletionScheduledFor: user.deletionScheduledFor,
    },
    now,
  );

  if (closureState === 'EXPIRED_PENDING_ANONYMIZE') {
    await anonymizeUserAndPlayer(user.id, { deferIfInProgress: true }).catch(() => null);
    return {
      blocked: true,
      reason: 'USER_INACTIVE',
      message: 'Esta conta foi encerrada após o término da carência de 7 dias.',
    };
  }

  const profile = user.athleteProfile;
  if (
    profile
    && profile.guardianGate === 'AGUARDANDO_RESPONSAVEL'
    && isMinor(profile.birthDate ?? null, now)
  ) {
    return {
      blocked: true,
      reason: 'MINOR_AWAITING_GUARDIAN',
      message: 'Acesso temporariamente suspenso até que um responsável legal assuma a tutela.',
    };
  }

  return { blocked: false, inClosureGrace: closureState === 'GRACE' };
}
