import { prisma } from '@/lib/prisma';
import * as plansRepo from '@/core/billing/plans-repository';
import { resolveGuardianLinkedAthleteBilling } from '../athlete-guardian-billing.logic';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    guardianLink: { findFirst: jest.fn(), findMany: jest.fn() },
    subscription: { findFirst: jest.fn() },
  },
}));
jest.mock('@/core/billing/plans-repository', () => ({ fetchAllPlans: jest.fn() }));

const baseOpts = {
  activeArea: 'ATLETA',
  playerId: 'p3',
  personalMatchesCount: 5,
  userCreatedAt: new Date('2026-01-01T12:00:00Z'),
};

describe('resolveGuardianLinkedAthleteBilling', () => {
  beforeEach(() => jest.clearAllMocks());

  it('concede ACTIVE ao dependente independente dentro do teto de 3 do plano FAMILY', async () => {
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({ guardianUserId: 'g1' });
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue({ planTier: 'FAMILY' });
    (plansRepo.fetchAllPlans as jest.Mock).mockResolvedValue([
      { id: 'FAMILY', name: 'Família', target: 'RESPONSAVEL', quotaAthletes: 3, isActive: true },
    ]);
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue([
      { playerId: 'p1' }, { playerId: 'p2' }, { playerId: 'p3' },
    ]);

    const result = await resolveGuardianLinkedAthleteBilling(baseOpts);
    expect(result?.status).toBe('ACTIVE');
    expect(result?.canCreateMatch).toBe(true);
    expect(result?.planId).toBe('FAMILY');
  });

  it('retorna null para o 4o dependente fora do teto de 3 do plano FAMILY', async () => {
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({ guardianUserId: 'g1' });
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue({ planTier: 'FAMILY' });
    (plansRepo.fetchAllPlans as jest.Mock).mockResolvedValue([
      { id: 'FAMILY', name: 'Família', target: 'RESPONSAVEL', quotaAthletes: 3, isActive: true },
    ]);
    (prisma.guardianLink.findMany as jest.Mock).mockResolvedValue([
      { playerId: 'p1' }, { playerId: 'p2' }, { playerId: 'p9' },
    ]);

    expect(await resolveGuardianLinkedAthleteBilling(baseOpts)).toBeNull();
  });

  it('retorna null quando o plano do responsável é RESPONSAVEL_PRO (cota 0)', async () => {
    (prisma.guardianLink.findFirst as jest.Mock).mockResolvedValue({ guardianUserId: 'g1' });
    (prisma.subscription.findFirst as jest.Mock).mockResolvedValue({ planTier: 'RESPONSAVEL_PRO' });
    (plansRepo.fetchAllPlans as jest.Mock).mockResolvedValue([
      { id: 'RESPONSAVEL_PRO', name: 'Responsável Pro', target: 'RESPONSAVEL', quotaAthletes: 0, isActive: true },
    ]);

    expect(await resolveGuardianLinkedAthleteBilling(baseOpts)).toBeNull();
  });
});
