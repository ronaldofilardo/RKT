import { resolveCoachLinkedAthleteBilling } from '../athlete-coach-billing.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachAthleteLink: { findMany: jest.fn() },
    subscription: { findFirst: jest.fn() },
  },
}));

describe('resolveCoachLinkedAthleteBilling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue(null);
  });

  it('retorna acesso herdado ACTIVE quando treinador particular tem plano ativo', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'coach-1', name: 'Carlos', billingExempt: false, createdAt: new Date(), subscriptions: [{ status: 'ACTIVE', pastDueSince: null }] } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(res?.status).toBe('ACTIVE');
    expect(res?.linkedEntityNotice).toBe('COACH_ACTIVE');
  });

  it('retorna acesso herdado ACTIVE quando treinador particular é isento ou está em carência D0-D4', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'coach-2', name: 'Ana', billingExempt: true, createdAt: new Date('2024-01-01'), subscriptions: [] } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(res?.status).toBe('ACTIVE');
    expect(res?.linkedEntityName).toBe('Ana');

    const recentPastDue = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'coach-3', name: 'Beto', billingExempt: false, createdAt: new Date('2024-01-01'), subscriptions: [{ status: 'PAST_DUE', pastDueSince: recentPastDue }] } },
    ]);
    const graceRes = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(graceRes?.status).toBe('ACTIVE');
    expect(graceRes?.linkedEntityName).toBe('Beto');
  });

  it('retorna null quando treinador está apenas em degustação sem assinatura (sem herdar ilimitado)', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'c-1', name: 'C1', billingExempt: false, createdAt: new Date(), subscriptions: [] } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(res).toBeNull();
  });

  it('retorna conta pessoal com aviso COACH_CANCELED quando treinador cancela plano', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'coach-1', name: 'Carlos', createdAt: new Date('2025-01-01'), subscriptions: [{ status: 'CANCELED', pastDueSince: new Date('2025-02-01') }] } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 1, userCreatedAt: new Date() });
    expect(res?.status).toBe('FREE_TRIAL');
    expect(res?.target).toBe('ATLETA_INDEPENDENTE');
    expect(res?.linkedEntityNotice).toBe('COACH_CANCELED');
    expect(res?.linkedEntityName).toBe('Carlos');
  });
});
