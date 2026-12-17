import { prisma } from '@/lib/prisma';
import { invalidateActor } from '@/services/accessService';

export type ClubRequestDecisionResult =
  | { ok: true; status: 'ACTIVE' | 'REJECTED' }
  | { ok: false; status: number; error: string; message: string };

/** Processa aceite ou recusa do responsável para solicitação iniciada por gestor (`initiatedBy === 'GESTOR'`). */
export async function decideClubRequestByGuardian(input: {
  linkId: string;
  guardianUserId: string;
  decision: 'ACCEPT' | 'REJECT';
}): Promise<ClubRequestDecisionResult> {
  const { linkId, guardianUserId, decision } = input;
  const existing = await prisma.playerCT.findFirst({
    where: { id: linkId, status: 'PENDING', initiatedBy: 'GESTOR' },
    select: { id: true, ctId: true, playerId: true, player: { select: { userId: true } } },
  });
  if (!existing) return { ok: false, status: 404, error: 'NOT_FOUND', message: 'Solicitação de clube não encontrada.' };

  const tutela = await prisma.guardianLink.findFirst({
    where: { guardianUserId, playerId: existing.playerId, status: 'ACTIVE', revokedAt: null },
    select: { id: true },
  });
  if (!tutela) return { ok: false, status: 403, error: 'FORBIDDEN', message: 'Sem tutela ativa para este dependente.' };

  const now = new Date();
  if (decision === 'ACCEPT') {
    const dataConsent = await prisma.consentRecord.findFirst({
      where: { guardianUserId, playerId: existing.playerId, purpose: 'DATA', revokedAt: null },
      select: { id: true },
    });
    if (!dataConsent) {
      return { ok: false, status: 403, error: 'DATA_CONSENT_REQUIRED', message: 'O consentimento DATA deste dependente é obrigatório.' };
    }

    await prisma.$transaction(async (tx) => {
      await tx.playerCT.update({ where: { id: existing.id }, data: { status: 'ACTIVE', since: now } });
      const coaches = await tx.membership.findMany({ where: { ctId: existing.ctId, kind: 'TREINADOR', status: 'ACTIVE' }, select: { userId: true } });
      if (coaches.length > 0) {
        await tx.coachAthleteLink.createMany({
          data: coaches.map((c) => ({ coachUserId: c.userId, playerId: existing.playerId, status: 'ACTIVE' })),
          skipDuplicates: true,
        });
      }
      await tx.auditLog.create({
        data: { actorUserId: guardianUserId, action: 'GUARDIAN_CT_REQUEST_ACCEPTED', resourceType: 'PlayerCT', resourceId: existing.id, ctId: existing.ctId, meta: { playerId: existing.playerId } },
      });
    });
    if (existing.player?.userId) invalidateActor(existing.player.userId);
    return { ok: true, status: 'ACTIVE' };
  }

  await prisma.$transaction(async (tx) => {
    await tx.playerCT.update({ where: { id: existing.id }, data: { status: 'REJECTED', endedAt: now } });
    await tx.auditLog.create({
      data: { actorUserId: guardianUserId, action: 'GUARDIAN_CT_REQUEST_REJECTED', resourceType: 'PlayerCT', resourceId: existing.id, ctId: existing.ctId, meta: { playerId: existing.playerId } },
    });
  });
  return { ok: true, status: 'REJECTED' };
}
