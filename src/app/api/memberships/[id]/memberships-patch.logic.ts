import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { activeCtIds, getProfiles, type Actor } from '@/core/access';
import { invalidateActor } from '@/services/accessService';
import { invalidateSessionCache } from '@/lib/session-version.logic';

export const MembershipStatusBodySchema = z.object({
  status: z.enum(['ACTIVE', 'SUSPENDED', 'ENDED']),
});

export interface ExistingMembershipRow {
  id: string;
  userId: string;
  kind: string;
  ctId: string | null;
  status: string;
}

export function canPatchMembership(actor: Actor, existing: ExistingMembershipRow): boolean {
  const profiles = getProfiles(actor);
  if (profiles.includes('ADMIN')) return true;
  if (profiles.includes('SUPORTE')) return existing.kind !== 'PLATAFORMA';
  if (existing.kind !== 'TREINADOR' || !existing.ctId) return false;
  return activeCtIds(actor, 'GESTOR').includes(existing.ctId);
}

export async function applyMembershipStatusChange(
  actorUserId: string,
  existing: ExistingMembershipRow,
  status: 'ACTIVE' | 'SUSPENDED' | 'ENDED',
) {
  const updated = await prisma.membership.update({
    where: { id: existing.id },
    data: { status, endedAt: status === 'ENDED' ? new Date() : null },
  });

  invalidateActor(updated.userId);
  invalidateSessionCache(updated.userId);

  await prisma.auditLog.create({
    data: {
      actorUserId,
      action: 'MEMBERSHIP_STATUS_UPDATED',
      resourceType: 'Membership',
      resourceId: updated.id,
      ctId: updated.ctId,
      meta: {
        previousStatus: existing.status,
        nextStatus: updated.status,
        kind: updated.kind,
        targetUserId: updated.userId,
      },
    },
  });

  return updated;
}
