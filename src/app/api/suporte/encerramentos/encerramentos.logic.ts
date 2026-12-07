import { prisma } from '@/lib/prisma';
import type { ClosureAuditItem, ClosureAuditResponse } from '@/app/suporte/encerramentos-types';
import { mapClubClosureItem, mapCoachClosureItem } from './encerramentos-mappers.logic';

export async function listAccountClosuresLogic(now: Date = new Date()): Promise<ClosureAuditResponse> {
  const [clubs, coaches] = await Promise.all([
    prisma.trainingCenter.findMany({
      where: {
        OR: [
          { closureStatus: 'APPROVED' },
          { subscriptions: { some: { status: { in: ['CANCELED', 'INACTIVE', 'PAST_DUE'] } } } },
        ],
      },
      select: {
        id: true, name: true, cnpj: true, status: true, closureStatus: true,
        closureReason: true, closureRequestedAt: true, closureDecidedAt: true,
        subscriptions: {
          orderBy: { updatedAt: 'desc' },
          take: 1,
          select: { status: true, rescissionReason: true, pastDueSince: true, updatedAt: true },
        },
        memberships: {
          where: { status: { in: ['ACTIVE', 'ENDED'] }, kind: { in: ['GESTOR', 'TREINADOR'] } },
          select: { kind: true, user: { select: { id: true, name: true, email: true, cpf: true } } },
        },
        playerCts: {
          where: { status: { in: ['ACTIVE', 'ENDED'] }, player: { userId: { not: null } } },
          select: { player: { select: { user: { select: { id: true, name: true, email: true, cpf: true } } } } },
        },
      },
    }),
    prisma.user.findMany({
      where: {
        OR: [
          { subscriptions: { some: { ctId: null, status: { in: ['CANCELED', 'INACTIVE', 'PAST_DUE'] } } } },
          { isActive: false, coachAthleteLinks: { some: {} } },
          { isActive: false, memberships: { some: { kind: 'TREINADOR', ctId: null } } },
        ],
      },
      select: {
        id: true, name: true, email: true, cpf: true, isActive: true, updatedAt: true,
        memberships: { where: { kind: 'TREINADOR', ctId: null }, select: { id: true }, take: 1 },
        subscriptions: {
          where: { ctId: null },
          orderBy: { updatedAt: 'desc' },
          take: 1,
          select: { planTier: true, status: true, rescissionReason: true, pastDueSince: true, updatedAt: true },
        },
        coachAthleteLinks: {
          where: { status: 'ACTIVE', player: { userId: { not: null } } },
          select: { player: { select: { user: { select: { id: true, name: true, email: true, cpf: true } } } } },
        },
      },
    }),
  ]);

  const items: ClosureAuditItem[] = [
    ...clubs.map((ct) => mapClubClosureItem(ct, now)).filter((x): x is ClosureAuditItem => Boolean(x)),
    ...coaches.map((c) => mapCoachClosureItem(c, now)).filter((x): x is ClosureAuditItem => Boolean(x)),
  ].sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime());

  const impactedUserIds = new Set(items.flatMap((i) => i.impactedUsers.map((u) => u.userId)));

  return {
    items,
    summary: {
      totalEntities: items.length,
      requestedCount: items.filter((i) => i.origin === 'REQUESTED').length,
      nonPaymentClosedCount: items.filter((i) => i.origin === 'NON_PAYMENT_CLOSED').length,
      pastDueCount: items.filter((i) => i.origin === 'NON_PAYMENT_PAST_DUE').length,
      totalImpactedUsers: impactedUserIds.size,
    },
  };
}
