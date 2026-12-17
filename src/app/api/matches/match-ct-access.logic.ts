import { getActor } from '@/services/accessService';
import { ForbiddenError } from '@/lib/errors';

export async function assertCtMembership(
  ctId: string | null | undefined,
  userId: string | undefined,
  options?: { isPoolAnnotation?: boolean },
) {
  if (!ctId) return;
  const actor = userId ? await getActor(userId) : null;
  const isStaffMember = Boolean(
    actor?.isActive &&
      actor.memberships.some(
        (membership) =>
          (membership.kind === 'GESTOR' || membership.kind === 'TREINADOR') &&
          membership.status === 'ACTIVE' &&
          membership.ctId === ctId,
      ),
  );
  const isPoolAthlete = Boolean(options?.isPoolAnnotation && actor?.isActive && actor?.athleteCtIds?.includes(ctId));
  if (!isStaffMember && !isPoolAthlete) throw new ForbiddenError('CT_MEMBERSHIP');
}
