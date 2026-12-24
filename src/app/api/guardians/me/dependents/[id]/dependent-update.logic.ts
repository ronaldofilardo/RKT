import { Prisma } from '@prisma/client';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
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
  try {
    const result = await withMinorTenantTx(
      { userId: guardianUserId, activeArea: 'RESPONSAVEL' },
      async (tx) => {
        const link = await tx.guardianLink.findFirst({
          where: { guardianUserId, playerId, status: 'ACTIVE', revokedAt: null },
          include: { player: { select: { id: true, name: true, nickname: true, birthDate: true, userId: true } } },
        });
        if (!link) {
          return { ok: false as const, status: 403 as const, error: 'FORBIDDEN', message: 'Sem permissão para editar este dependente' };
        }
        if (!isMinor(link.player.birthDate, new Date())) {
          return { ok: false as const, status: 403 as const, error: 'FORBIDDEN', message: 'Dependente atingiu a maioridade civil e gerencia os próprios dados' };
        }
        const playerData: { name?: string; nickname?: string | null } = {};
        if (input.name !== undefined) playerData.name = input.name;
        if (input.nickname !== undefined) playerData.nickname = input.nickname;

        const p = await tx.player.update({ where: { id: playerId }, data: playerData, select: { id: true, name: true, nickname: true } });
        if (link.player.userId && input.name !== undefined) {
          await tx.user.update({ where: { id: link.player.userId }, data: { name: input.name } });
        }
        return { ok: true as const, updated: p, userId: link.player.userId, playerData };
      },
    );
    if (!result.ok) return result;
    if (result.userId) invalidateActor(result.userId);
    await writeAuditLog({
      actorUserId: guardianUserId,
      action: 'GUARDIAN_DEPENDENT_UPDATED',
      resourceType: 'Player',
      resourceId: playerId,
      meta: result.playerData,
    }).catch(() => null);
    return { ok: true, data: { playerId: result.updated.id, name: result.updated.name, nickname: result.updated.nickname } };
  } catch (err) {
    if (isNicknameConflict(err)) {
      return { ok: false, status: 409, error: 'NICKNAME_TAKEN', message: 'Este apelido já está em uso. Escolha outro.' };
    }
    throw err;
  }
}
