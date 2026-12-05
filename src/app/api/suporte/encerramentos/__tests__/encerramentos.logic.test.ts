import { listAccountClosuresLogic } from '../encerramentos.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findMany: jest.fn() },
    user: { findMany: jest.fn() },
  },
}));

const now = new Date('2026-12-04T12:00:00Z');
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

describe('listAccountClosuresLogic', () => {
  beforeEach(() => jest.clearAllMocks());

  it('lista clube encerrado por solicitação e treinador particular inadimplente com seus impactados', async () => {
    (prisma.trainingCenter.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'ct-1', name: 'Clube Alpha', cnpj: '111', status: 'SUSPENDED',
        closureStatus: 'APPROVED', closureReason: 'NOT_USING', closureRequestedAt: now, closureDecidedAt: now,
        subscriptions: [{ status: 'CANCELED', rescissionReason: 'NOT_USING', pastDueSince: null, updatedAt: now }],
        memberships: [{ kind: 'GESTOR', user: { id: 'u-g', name: 'Ana', email: 'ana@x.com', cpf: null } }],
        playerCts: [{ player: { user: { id: 'u-a', name: 'Bia', email: 'bia@x.com', cpf: null } } }],
      },
    ]);
    (prisma.user.findMany as jest.Mock).mockResolvedValue([
      {
        id: 'u-c', name: 'Carlos', email: 'carlos@x.com', cpf: null, isActive: true, updatedAt: now,
        memberships: [{ id: 'm-1' }],
        subscriptions: [{ planTier: 'COACH_PRO', status: 'PAST_DUE', rescissionReason: null, pastDueSince: daysAgo(10), updatedAt: now }],
        coachAthleteLinks: [{ player: { user: { id: 'u-ac', name: 'Davi', email: 'davi@x.com', cpf: null } } }],
      },
    ]);

    const res = await listAccountClosuresLogic(now);
    expect(res.summary).toEqual({
      totalEntities: 2, requestedCount: 1, nonPaymentClosedCount: 0, pastDueCount: 1, totalImpactedUsers: 4,
    });
    expect(res.items.find((i) => i.id === 'club:ct-1')?.impactedUsers.map((u) => u.effect)).toEqual([
      'ACCESS_BLOCKED', 'PERSONAL_ACCOUNT_KEPT',
    ]);
    expect(res.items.find((i) => i.id === 'coach:u-c')?.impactedUsers.map((u) => u.effect)).toEqual([
      'READ_ONLY_MODE', 'READ_ONLY_MODE',
    ]);
  });
});
