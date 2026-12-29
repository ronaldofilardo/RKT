import type { Prisma } from '@prisma/client';

export const FINANCIAL_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  cpf: true,
  role: true,
  canOperate: true,
  isActive: true,
  billingExempt: true,
  createdAt: true,
  memberships: {
    where: { status: { in: ['ACTIVE', 'ENDED'] } },
    orderBy: [{ status: 'asc' }, { endedAt: 'desc' }],
    select: {
      kind: true,
      preset: true,
      status: true,
      ctId: true,
      ct: {
        select: {
          id: true,
          name: true,
          status: true,
          closureStatus: true,
          billingExempt: true,
          createdAt: true,
          subscriptions: {
            orderBy: { updatedAt: 'desc' },
            take: 1,
            include: { invoices: { orderBy: { createdAt: 'desc' }, take: 1 } },
          },
        },
      },
    },
  },
  coachAthleteLinks: {
    where: { status: { in: ['ACTIVE', 'ENDED'] } },
    orderBy: { status: 'asc' },
    select: { id: true, status: true },
    take: 1,
  },
  athleteProfile: {
    select: {
      id: true,
      coachAthleteLinks: {
        where: { status: 'ACTIVE' },
        select: { id: true },
        take: 1,
      },
      playerCts: {
        where: { status: { in: ['ACTIVE', 'ENDED'] } },
        orderBy: [{ status: 'asc' }, { endedAt: 'desc' }],
        select: {
          status: true,
          ct: {
            select: {
              id: true,
              name: true,
              status: true,
              closureStatus: true,
              billingExempt: true,
              subscriptions: {
                where: { status: 'ACTIVE' },
                orderBy: { updatedAt: 'desc' },
                take: 1,
                select: { id: true, planTier: true, cycle: true, status: true },
              },
            },
          },
        },
      },
    },
  },
  guardianLinks: {
    where: { status: 'ACTIVE', revokedAt: null },
    select: { id: true },
    take: 1,
  },
  spectatingMatches: {
    where: { revokedAt: null },
    select: { id: true },
    take: 1,
  },
  subscriptions: {
    orderBy: { createdAt: 'desc' },
    take: 1,
    include: { invoices: { orderBy: { createdAt: 'desc' }, take: 1 } },
  },
} satisfies Prisma.UserSelect;
