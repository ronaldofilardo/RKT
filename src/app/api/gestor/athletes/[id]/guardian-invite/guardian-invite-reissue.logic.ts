import { createHash, randomBytes } from 'crypto';
import { prisma } from '@/lib/prisma';
import { withMinorTenantTx } from '@/lib/db/minor-tenant-dal';
import { isMinor } from '@/core/access/age';
import { PLACEHOLDER_GUARDIAN_PASSWORD_HASH } from '@/app/api/guardians/invites/[token]/activate/activate-validation.logic';

export interface ReissueGuardianInviteInput {
  ctId: string;
  idOrPlayerId: string;
  actorUserId: string;
  guardianName?: string;
  guardianCpf?: string;
  guardianPhone?: string;
  guardianContact?: string;
}

export type ReissueGuardianInviteResult =
  | { ok: false; status: number; error: string; message: string }
  | { ok: true; guardianNoticeToken: string; guardianName: string | null; expiresAt: Date; guardianAlreadyHasAccount: boolean };

/** Reemite convite ECA para atleta menor do CT, revogando convites não usados anteriores. */
export async function reissueGuardianInvite(input: ReissueGuardianInviteInput): Promise<ReissueGuardianInviteResult> {
  const playerCt = await prisma.playerCT.findFirst({
    where: { OR: [{ id: input.idOrPlayerId }, { playerId: input.idOrPlayerId }], ctId: input.ctId },
    include: {
      player: {
        select: {
          id: true,
          birthDate: true,
          guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { id: true }, take: 1 },
          guardianInvites: { orderBy: { createdAt: 'desc' }, take: 1 },
        },
      },
    },
  });
  if (!playerCt) return { ok: false, status: 404, error: 'NOT_FOUND', message: 'Atleta não encontrado no elenco do clube.' };
  if (!isMinor(playerCt.player.birthDate, new Date())) return { ok: false, status: 400, error: 'NOT_A_MINOR', message: 'Atleta já é maior de idade.' };
  if (playerCt.player.guardianLinks.length > 0) return { ok: false, status: 409, error: 'MONOTUTELA_CONFLICT', message: 'Este menor já possui responsável legal ativo.' };

  const prev = playerCt.player.guardianInvites[0];
  const gName = input.guardianName?.trim() || prev?.preGuardianName || null;
  const gCpf = input.guardianCpf ? input.guardianCpf.replace(/\D/g, '') : (prev?.preGuardianCpf ?? null);
  const gCpfHash = gCpf ? createHash('sha256').update(gCpf).digest('hex') : null;
  const gPhone = input.guardianPhone ?? prev?.preGuardianPhone ?? null;
  const gContact = input.guardianContact ?? prev?.preGuardianContact ?? null;

  const token = randomBytes(24).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const codeHash = createHash('sha256').update(Math.floor(100000 + Math.random() * 900000).toString()).digest('hex');
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  await withMinorTenantTx(
    { userId: input.actorUserId, ctId: input.ctId, activeArea: 'GESTOR' },
    async (tx) => {
      await tx.guardianInvite.updateMany({ where: { playerId: playerCt.player.id, usedAt: null, revokedAt: null }, data: { revokedAt: now } });
      await tx.guardianInvite.create({
        data: {
          playerId: playerCt.player.id, ctId: input.ctId, createdByUserId: input.actorUserId, createdByKind: 'GESTOR',
          preGuardianName: gName, preGuardianCpf: gCpf, preGuardianCpfHash: gCpfHash,
          preGuardianPhone: gPhone, preGuardianContact: gContact, tokenHash, codeHash, expiresAt,
        },
      });
      await tx.auditLog.create({
        data: { actorUserId: input.actorUserId, action: 'GUARDIAN_INVITE_REISSUED', resourceType: 'Player', resourceId: playerCt.player.id, ctId: input.ctId, meta: { hasPreCpf: Boolean(gCpf) } },
      });
    },
  );

  const existingGuardian = gCpf ? await prisma.user.findUnique({ where: { cpf: gCpf }, select: { passwordHash: true } }) : null;
  const guardianAlreadyHasAccount = Boolean(existingGuardian?.passwordHash && existingGuardian.passwordHash !== PLACEHOLDER_GUARDIAN_PASSWORD_HASH);
  return { ok: true, guardianNoticeToken: token, guardianName: gName, expiresAt, guardianAlreadyHasAccount };
}
