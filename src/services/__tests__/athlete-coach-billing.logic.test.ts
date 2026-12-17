import { resolveCoachLinkedAthleteBilling } from '../athlete-coach-billing.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    coachAthleteLink: { findMany: jest.fn() },
    subscription: { findFirst: jest.fn() },
    match: { count: jest.fn(), groupBy: jest.fn() },
  },
}));

describe('resolveCoachLinkedAthleteBilling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue(null);
    (prisma.match.count as jest.Mock).mockResolvedValue(0);
    (prisma.match.groupBy as jest.Mock).mockResolvedValue([]);
  });

  it('retorna acesso herdado ACTIVE quando treinador particular tem plano ativo sem contar partidas', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'coach-1', name: 'Carlos', billingExempt: false, createdAt: new Date(), subscriptions: [{ status: 'ACTIVE', pastDueSince: null }] } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(res?.status).toBe('ACTIVE');
    expect(res?.linkedEntityNotice).toBe('COACH_ACTIVE');
    expect(prisma.match.groupBy).not.toHaveBeenCalled();
    expect(prisma.match.count).not.toHaveBeenCalled();
  });

  it('faz short-circuit sem consultar partidas quando treinador particular é isento', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'coach-2', name: 'Ana', billingExempt: true, createdAt: new Date('2024-01-01'), subscriptions: [] } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(res?.status).toBe('ACTIVE');
    expect(res?.linkedEntityName).toBe('Ana');
    expect(prisma.match.groupBy).not.toHaveBeenCalled();
    expect(prisma.match.count).not.toHaveBeenCalled();
  });

  it('agrupa contagem de partidas em uma única query groupBy para múltiplos treinadores sem plano', async () => {
    (prisma.coachAthleteLink.findMany as jest.Mock).mockResolvedValue([
      { coach: { id: 'c-1', name: 'C1', billingExempt: false, createdAt: new Date('2025-01-01'), subscriptions: [] } },
      { coach: { id: 'c-2', name: 'C2', billingExempt: false, createdAt: new Date('2025-01-01'), subscriptions: [] } },
    ]);
    (prisma.match.groupBy as jest.Mock).mockResolvedValue([
      { createdByUserId: 'c-1', _count: { _all: 3 } },
      { createdByUserId: 'c-2', _count: { _all: 1 } },
    ]);
    const res = await resolveCoachLinkedAthleteBilling({ userId: 'u-1', activeArea: 'ATLETA', personalMatchesCount: 0, userCreatedAt: new Date() });
    expect(res?.status).toBe('ACTIVE');
    expect(res?.linkedEntityName).toBe('C2');
    expect(prisma.match.groupBy).toHaveBeenCalledTimes(1);
    expect(prisma.match.count).not.toHaveBeenCalled();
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
