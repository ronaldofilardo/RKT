import { resolveCoachLinkedAthleteBilling } from '../athlete-coach-billing.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachAthleteLink: { findMany: jest.fn() },
    subscription: { findFirst: jest.fn() },
    match: { count: jest.fn() },
  },
}));

describe('resolveCoachLinkedAthleteBilling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.match.count as jest.Mock).mockResolvedValue(0);
  });

  it('retorna acesso herdado ACTIVE quando treinador particular tem plano ativo', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'coach-1', name: 'Carlos', createdAt: new Date(), subscriptions: [{ status: 'ACTIVE', pastDueSince: null }] } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(res?.status).toBe('ACTIVE');
    expect(res?.linkedEntityNotice).toBe('COACH_ACTIVE');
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
