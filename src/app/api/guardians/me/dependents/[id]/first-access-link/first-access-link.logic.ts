import { randomBytes, randomInt } from 'crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { ApiError } from '@/lib/errors';
import { cleanCpf } from '@/core/athlete/cpf';
import { issueAthleteFirstAccessLink } from '@/services/athlete-first-access-link.logic';

export interface IssueDependentFirstAccessResult {
  token: string;
  expiresAt: string;
  identifier: string;
  playerName: string;
}

async function createSafeDependentUser(input: {
  playerId: string; playerName: string; playerCpf: string | null; requestedEmail?: string;
}): Promise<{ userId: string; email: string }> {
  const clean = cleanCpf(input.playerCpf ?? '');
  const normalizedEmail = input.requestedEmail?.trim().toLowerCase() || null;

  if (normalizedEmail) {
    const emailOwner = await prisma.user.findUnique({ where: { email: normalizedEmail }, select: { id: true } });
    if (emailOwner) throw new ApiError('EMAIL_ALREADY_IN_USE', {}, 409, 'Este e-mail já pertence a outra conta no sistema.');
  }
  if (clean) {
    const cpfOwner = await prisma.user.findFirst({ where: { cpf: clean }, select: { id: true } });
    if (cpfOwner) throw new ApiError('CPF_ALREADY_IN_USE', {}, 409, 'Este CPF já pertence a outra conta no sistema.');
  }

  const email = normalizedEmail || (clean ? `${clean}@rkt.local` : `atleta_${input.playerId.slice(0, 8)}@rkt.local`);
  const passwordHash = await bcrypt.hash(randomInt(10000000, 100000000).toString(), 10);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name: input.playerName, email, cpf: clean || `DEP_${Date.now()}_${randomBytes(4).toString('hex')}`,
        passwordHash, mustChangePassword: true, tempPasswordExpiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        role: 'ANNOTATOR', canOperate: true,
      },
    });
    const claimed = await tx.player.updateMany({
      where: { id: input.playerId, userId: null },
      data: { userId: user.id, email, identityStatus: 'CONFIRMED' },
    });
    if (claimed.count !== 1) throw new ApiError('CONFLICT', {}, 409, 'Este dependente já possui uma conta vinculada.');
    return { userId: user.id, email };
  });
}

export async function issueDependentFirstAccessLink(params: {
  actorUserId: string; playerId: string; requestedEmail?: string;
}): Promise<IssueDependentFirstAccessResult> {
  const player = await prisma.player.findUnique({
    where: { id: params.playerId },
    select: {
      id: true, name: true, cpf: true, email: true, userId: true, createdByUserId: true, guardianGate: true,
      user: { select: { id: true, email: true, mustChangePassword: true } },
    },
  });
  if (!player) throw new ApiError('NOT_FOUND', {}, 404, 'Dependente não encontrado.');

  const activeLink = await prisma.guardianLink.findFirst({
    where: { guardianUserId: params.actorUserId, playerId: player.id, status: 'ACTIVE', revokedAt: null },
    select: { id: true },
  });
  const isOwnFamilyAdult = String(player.guardianGate) === 'FAMILY_ADULT' && player.createdByUserId === params.actorUserId;
  if (!activeLink && !isOwnFamilyAdult) {
    throw new ApiError('FORBIDDEN', {}, 403, 'Você não tem permissão para liberar acesso deste dependente.');
  }
  if (player.userId && player.user && player.user.mustChangePassword === false) {
    throw new ApiError('ACCOUNT_ALREADY_ACTIVE', {}, 409, 'Esta conta já possui senha própria. O usuário deve usar "Esqueci minha senha".');
  }

  const account = player.userId && player.user
    ? { userId: player.user.id, email: player.user.email }
    : await createSafeDependentUser({ playerId: player.id, playerName: player.name, playerCpf: player.cpf, requestedEmail: params.requestedEmail });

  const { token, expiresAt } = await issueAthleteFirstAccessLink({
    userId: account.userId, userEmail: account.email, ctId: null, issuedByUserId: params.actorUserId,
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: params.actorUserId, action: 'DEPENDENT_FIRST_ACCESS_LINK_ISSUED',
      resourceType: 'User', resourceId: account.userId,
      meta: { playerId: player.id, dependentName: player.name, isAdultBeneficiary: isOwnFamilyAdult },
    },
  }).catch(() => null);

  return { token, expiresAt: expiresAt.toISOString(), identifier: account.email, playerName: player.name };
}
