import { prisma } from '@/lib/prisma';
import type { MembershipKind } from '@prisma/client';

const KINDS_TO_REMOVE: Record<string, MembershipKind[]> = {
  SUPORTE: ['GESTOR', 'TREINADOR'],
  GESTOR: ['PLATAFORMA', 'TREINADOR'],
  TREINADOR: ['PLATAFORMA', 'GESTOR'],
};

export async function removeIncompatibleMemberships(userId: string, targetRole: string): Promise<void> {
  if (!prisma.membership?.deleteMany) return;
  const kindsToRemove = KINDS_TO_REMOVE[targetRole] ?? ['PLATAFORMA', 'GESTOR', 'TREINADOR'];
  await prisma.membership.deleteMany({ where: { userId, kind: { in: kindsToRemove } } });
  if (targetRole === 'SUPORTE') {
    await prisma.membership.deleteMany({
      where: { userId, kind: 'PLATAFORMA', preset: { not: 'SUPORTE' } },
    });
  }
}

export async function ensureMembershipForRole(
  userId: string,
  targetRole: 'SUPORTE' | 'GESTOR' | 'TREINADOR',
  memberships: Array<{ kind: string; preset?: string | null }>,
): Promise<void> {
  if (!prisma.membership?.create) return;
  if (targetRole === 'SUPORTE') {
    if (memberships.some((m) => m.kind === 'PLATAFORMA' && m.preset === 'SUPORTE')) return;
    await prisma.membership.create({
      data: { userId, kind: 'PLATAFORMA', preset: 'SUPORTE', status: 'ACTIVE' },
    });
    return;
  }
  if (memberships.some((m) => m.kind === targetRole)) return;
  const ct = await prisma.trainingCenter?.findFirst?.({ where: { status: 'ACTIVE' } });
  await prisma.membership.create({
    data: { userId, kind: targetRole, status: 'ACTIVE', ctId: ct?.id || null },
  });
}

export async function syncAthleteRoleProfile(params: {
  userId: string;
  targetRole: 'ATLETA_CLUBE' | 'ATLETA_INDEPENDENTE';
  name: string;
  email: string;
  existingPlayerId?: string;
}): Promise<void> {
  let playerId = params.existingPlayerId;
  if (!playerId && prisma.player?.create) {
    const player = await prisma.player.create({
      data: { name: params.name, email: params.email, userId: params.userId, createdByUserId: params.userId },
    });
    playerId = player.id;
  }
  if (!playerId) return;
  if (params.targetRole === 'ATLETA_INDEPENDENTE') {
    if (prisma.playerCT?.deleteMany) await prisma.playerCT.deleteMany({ where: { playerId } });
    return;
  }
  if (!prisma.trainingCenter?.findFirst || !prisma.playerCT?.upsert) return;
  const ct = await prisma.trainingCenter.findFirst({ where: { status: 'ACTIVE' } });
  if (!ct) return;
  await prisma.playerCT.upsert({
    where: { playerId_ctId: { playerId, ctId: ct.id } },
    create: { playerId, ctId: ct.id, status: 'ACTIVE' },
    update: { status: 'ACTIVE' },
  });
}
