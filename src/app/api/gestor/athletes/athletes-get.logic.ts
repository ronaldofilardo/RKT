import { prisma } from '@/lib/prisma';

export type AthleteListFilter = 'ACTIVE' | 'INACTIVE' | 'ALL' | 'ENDED';
type AccountStatus = 'ACTIVE' | 'PASSWORD_PENDING' | 'NO_ACCOUNT';

function accountStatusOf(user?: { mustChangePassword: boolean } | null): AccountStatus {
  if (!user) return 'NO_ACCOUNT';
  return user.mustChangePassword ? 'PASSWORD_PENDING' : 'ACTIVE';
}

function resolveAthleteStatusWhere(filter: AthleteListFilter) {
  if (filter === 'ENDED') return 'ENDED';
  if (filter === 'INACTIVE') return 'INACTIVE';
  if (filter === 'ALL') return { in: ['ACTIVE', 'INACTIVE'] };
  return 'ACTIVE';
}

function firstTruthy(...values: Array<string | null | undefined>): string | null {
  return values.find((v): v is string => Boolean(v)) ?? null;
}

function mapGestorAthleteRow(pct: any) {
  const p = pct.player;
  if (pct.status === 'ENDED') {
    return {
      ...pct,
      clubStatus: 'ENDED',
      player: {
        id: p.id, name: p.name, nickname: p.nickname, birthDate: p.birthDate, age: p.age,
        gender: p.gender, dominance: p.dominance, backhand: p.backhand, rankings: p.rankings,
        guardianGate: p.guardianGate, createdAt: p.createdAt,
        city: null, state: null, cpf: null, cpfLast2: null, email: null, user: null,
        isConsented: false, guardianStatus: 'NO_ACCOUNT' as AccountStatus,
        guardianName: null, guardianCpf: null, guardianPhone: null, guardianRelationship: null,
      },
    };
  }
  const activeLink = p.guardianLinks?.[0];
  const invite = p.guardianInvites?.[0];
  const isConsented = Boolean(activeLink?.confirmedAt || invite?.usedAt || (p.consentRecords?.length ?? 0) > 0);
  const guardianStatus = activeLink?.confirmedAt && activeLink.guardian
    ? accountStatusOf(activeLink.guardian)
    : accountStatusOf(invite?.guardianUser);
  return {
    ...pct,
    clubStatus: pct.status,
    player: {
      ...p,
      isConsented,
      guardianStatus,
      guardianName: firstTruthy(activeLink?.guardian?.name, invite?.guardianUser?.name, invite?.preGuardianName),
      guardianCpf: firstTruthy(activeLink?.guardian?.cpf, invite?.guardianUser?.cpf, invite?.preGuardianCpf),
      guardianPhone: firstTruthy(invite?.preGuardianPhone, invite?.preGuardianContact),
      guardianRelationship: firstTruthy(activeLink?.relation, invite?.preGuardianContact),
      guardianLinks: undefined,
      guardianInvites: undefined,
      consentRecords: undefined,
    },
  };
}

export async function getGestorAthletesList(ctId: string, limit = 50, offset = 0, filter: AthleteListFilter = 'ACTIVE') {
  const safeLimit = Math.min(Math.max(limit, 1), 100);
  const safeOffset = Math.max(offset, 0);
  const playerCts = await prisma.playerCT.findMany({
    where: { ctId, status: resolveAthleteStatusWhere(filter) },
    include: {
      player: {
        select: {
          id: true, name: true, nickname: true, email: true, birthDate: true, age: true,
          cpf: true, cpfLast2: true, gender: true, dominance: true, backhand: true,
          city: true, state: true, rankings: true, guardianGate: true, createdAt: true,
          guardianLinks: { where: { status: 'ACTIVE', revokedAt: null }, select: { id: true, relation: true, confirmedAt: true, guardian: { select: { name: true, cpf: true, email: true, mustChangePassword: true } } }, take: 1 },
          guardianInvites: { select: { id: true, usedAt: true, preGuardianName: true, preGuardianCpf: true, preGuardianPhone: true, preGuardianContact: true, guardianUser: { select: { name: true, cpf: true, email: true, mustChangePassword: true } } }, orderBy: { createdAt: 'desc' }, take: 1 },
          consentRecords: { where: { purpose: 'DATA', revokedAt: null }, select: { id: true }, take: 1 },
          user: { select: { id: true, name: true, cpf: true, email: true, mustChangePassword: true } },
        },
      },
    },
    orderBy: { since: 'desc' },
    skip: safeOffset,
    take: safeLimit + 1,
  });

  const hasMore = playerCts.length > safeLimit;
  return { items: playerCts.slice(0, safeLimit).map(mapGestorAthleteRow), hasMore, nextOffset: hasMore ? safeOffset + safeLimit : null };
}
