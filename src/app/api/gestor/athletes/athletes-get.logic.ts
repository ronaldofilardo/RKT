import { prisma } from '@/lib/prisma';

export type AthleteListFilter = 'ACTIVE' | 'INACTIVE' | 'ALL';
type AccountStatus = 'ACTIVE' | 'PASSWORD_PENDING' | 'NO_ACCOUNT';

function accountStatusOf(user?: { mustChangePassword: boolean } | null): AccountStatus {
  if (!user) return 'NO_ACCOUNT';
  return user.mustChangePassword ? 'PASSWORD_PENDING' : 'ACTIVE';
}

function resolveAthleteStatusWhere(filter: AthleteListFilter) {
  if (filter === 'INACTIVE') return 'INACTIVE';
  if (filter === 'ALL') return { in: ['ACTIVE', 'INACTIVE'] };
  return 'ACTIVE';
}

export async function getGestorAthletesList(
  ctId: string, limit = 50, offset = 0, filter: AthleteListFilter = 'ACTIVE',
) {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const safeOffset = Math.max(offset, 0);
  const statusWhere = resolveAthleteStatusWhere(filter);
  const playerCts = await prisma.playerCT.findMany({
    where: { ctId, status: statusWhere },
    include: {
      player: {
        select: {
          id: true, name: true, nickname: true, email: true, birthDate: true, age: true,
          cpf: true, cpfLast2: true, gender: true, dominance: true, backhand: true,
          rankings: true, guardianGate: true, createdAt: true,
          guardianLinks: {
            where: { status: 'ACTIVE', revokedAt: null },
            select: { id: true, relation: true, confirmedAt: true, guardian: { select: { name: true, cpf: true, email: true, mustChangePassword: true } } },
            take: 1,
          },
          guardianInvites: {
            select: {
              id: true, usedAt: true, preGuardianName: true, preGuardianCpf: true,
              preGuardianPhone: true, preGuardianContact: true,
              guardianUser: { select: { name: true, cpf: true, email: true, mustChangePassword: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 1,
          },
          consentRecords: {
            where: { purpose: 'DATA', revokedAt: null },
            select: { id: true },
            take: 1,
          },
          user: { select: { id: true, name: true, cpf: true, email: true, mustChangePassword: true } },
        },
      },
    },
    orderBy: { since: 'desc' },
    skip: safeOffset,
    take: safeLimit + 1,
  });

  const hasMore = playerCts.length > safeLimit;
  const items = playerCts.slice(0, safeLimit).map((pct) => {
    const p = pct.player;
    const activeLink = p.guardianLinks?.[0];
    const invite = p.guardianInvites?.[0];
    const isConsented = Boolean(
      (activeLink && activeLink.confirmedAt) ||
      (invite && invite.usedAt) ||
      (p.consentRecords && p.consentRecords.length > 0),
    );
    const guardianName = activeLink?.guardian?.name || invite?.guardianUser?.name || invite?.preGuardianName || null;
    const guardianCpf = activeLink?.guardian?.cpf || invite?.guardianUser?.cpf || invite?.preGuardianCpf || null;
    const guardianPhone = invite?.preGuardianPhone || invite?.preGuardianContact || null;
    const guardianRelationship = activeLink?.relation || invite?.preGuardianContact || null;

    const guardianStatus = activeLink?.confirmedAt && activeLink.guardian
      ? accountStatusOf(activeLink.guardian)
      : accountStatusOf(invite?.guardianUser);
    return {
      ...pct,
      clubStatus: pct.status,
      player: {
        ...p, isConsented, guardianStatus, guardianName, guardianCpf, guardianPhone, guardianRelationship,
        guardianLinks: undefined, guardianInvites: undefined, consentRecords: undefined,
      },
    };
  });
  return { items, hasMore, nextOffset: hasMore ? safeOffset + safeLimit : null };
}
