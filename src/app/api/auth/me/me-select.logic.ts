import type { Prisma } from '@prisma/client';

/**
 * Seleção de `User` usada por `GET /api/auth/me`.
 * `satisfies` preserva o tipo literal do select, mantendo o resultado do Prisma
 * com a mesma forma (e inferência) do select escrito inline na rota.
 */
export const ME_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  cpf: true,
  billingExempt: true,
  trialExpiredAt: true,
  createdAt: true,
  onboardedAt: true,
  mustChangePassword: true,
  canOperate: true,
  memberships: {
    where: { status: 'ACTIVE' },
    select: {
      kind: true,
      preset: true,
      ctId: true,
      status: true,
      ct: {
        select: {
          id: true,
          name: true,
          status: true,
          closureStatus: true,
          closureDecidedAt: true,
          createdAt: true,
          billingExempt: true,
          billingExemptRevokedAt: true,
          trialExpiredAt: true,
          subscriptions: {
            where: { status: { in: ['ACTIVE', 'PAST_DUE', 'CANCELED', 'INACTIVE'] } },
            orderBy: { updatedAt: 'desc' },
            select: { id: true, status: true, pastDueSince: true },
            take: 1,
          },
        },
      },
    },
  },
  coachAthleteLinks: {
    where: { status: 'ACTIVE' },
    select: {
      playerId: true,
      player: {
        select: {
          playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } },
        },
      },
    },
  },
  createdPlayers: {
    where: { NOT: { identityStatus: 'PROVISIONAL', userId: null } },
    select: {
      id: true,
      playerCts: { where: { status: 'ACTIVE' }, select: { ctId: true, status: true } },
    },
  },
  athleteProfile: {
    select: {
      id: true,
      birthDate: true,
      playerCts: {
        where: { status: 'ACTIVE' },
        select: {
          ctId: true,
          ct: { select: { id: true, name: true, status: true, closureStatus: true, closureDecidedAt: true } },
        },
      },
      coachAthleteLinks: {
        where: { status: 'ACTIVE' },
        select: { coachUserId: true },
        take: 1,
      },
    },
  },
  guardianLinks: {
    where: { status: 'ACTIVE', revokedAt: null },
    select: {
      playerId: true,
      confirmedAt: true,
      revokedAt: true,
      player: { select: { id: true, birthDate: true } },
    },
  },
} satisfies Prisma.UserSelect;
