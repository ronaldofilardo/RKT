import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { isMinor } from '@/core/access/age';
import { invalidateActor } from '@/services/accessService';
import { writeAuditLog } from '@/services/audit-log.service';
import type { UpdateGuardianDependentInput } from '@/schemas/guardian-dependent';

export type UpdateDependentResult =
  | { ok: true; data: { playerId: string; name: string; nickname: string | null } }
  | { ok: false; status: 403 | 409; error: string; message: string };

function isNicknameConflict(err: unknown): boolean {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError)) return false;
  if (err.code !== 'P2002') return false;
  const target = err.meta?.target;
  if (!target) return true;
  return Array.isArray(target) ? target.includes('nickname') : String(target).includes('nickname');
}

export async function updateGuardianDependent(params: {
  guardianUserId: string;
  playerId: string;
  input: UpdateGuardianDependentInput;
}): Promise<UpdateDependentResult> {
  const { guardianUserId, playerId, input } = params;
  const link = await prisma.guardianLink.findFirst({
    where: { guardianUserId, playerId, status: 'ACTIVE', revokedAt: null },
    include: { player: { select: { id: true, name: true, nickname: true, birthDate: true, userId: true } } },
  });
  if (!link) {
    return { ok: false, status: 403, error: 'FORBIDDEN', message: 'Sem permissão para editar este dependente' };
  }
  if (!isMinor(link.player.birthDate, new Date())) {
    return { ok: false, status: 403, error: 'FORBIDDEN', message: 'Dependente atingiu a maioridade civil e gerencia os próprios dados' };
  }

  const playerData: { name?: string; nickname?: string | null } = {};
  if (input.name !== undefined) playerData.name = input.name;
  if (input.nickname !== undefined) playerData.nickname = input.nickname;

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const p = await tx.player.update({ where: { id: playerId }, data: playerData, select: { id: true, name: true, nickname: true } });
      if (link.player.userId && input.name !== undefined) {
        await tx.user.update({ where: { id: link.player.userId }, data: { name: input.name } });
      }
      return p;
    });
    if (link.player.userId) invalidateActor(link.player.userId);
    await writeAuditLog({
      actorUserId: guardianUserId,
      action: 'GUARDIAN_DEPENDENT_UPDATED',
      resourceType: 'Player',
      resourceId: playerId,
      meta: playerData,
    }).catch(() => null);
    return { ok: true, data: { playerId: updated.id, name: updated.name, nickname: updated.nickname } };
  } catch (err) {
    if (isNicknameConflict(err)) {
      return { ok: false, status: 409, error: 'NICKNAME_TAKEN', message: 'Este apelido já está em uso. Escolha outro.' };
    }
    throw err;
  }
}
