import { resolveCheckoutPayer } from '../create-session/checkout-payer.logic';
import { doesPlanCoverTarget } from '@/core/billing/plan-target-rules';
import { hasPersonalActiveSubscription } from '@/services/ct-billing-helpers.logic';
import { prisma } from '@/lib/prisma';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    subscription: { findMany: jest.fn() },
  },
}));

const mockPrisma = prisma as jest.Mocked<typeof prisma>;

describe('Checkout Hardening (B-04, B-05, B-06 Opção A)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('prioriza dependentPlayerId sobre membership de GESTOR e vincula ao playerId', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'u-pai-gestor', name: 'Pai Gestor', email: 'pai@clube.com', cpf: '52998224725',
      memberships: [{ kind: 'GESTOR', ctId: 'ct-1', ct: { id: 'ct-1', name: 'Clube', cnpj: '111', email: 'c@c.com' } }],
      guardianLinks: [{ playerId: 'child-1' }],
    });

    const payer = await resolveCheckoutPayer('u-pai-gestor', 'child-1', { planTarget: 'ATLETA_INDEPENDENTE' });
    expect(payer.isCt).toBe(false);
    expect(payer.playerId).toBe('child-1');
    expect(payer.externalReference).toBe('PLAYER:child-1');
  });

  it('impede contratação de plano GESTOR_CT para quem não é gestor ativo', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'u-atleta', name: 'Atleta', email: 'a@a.com', cpf: '52998224725',
      memberships: [], guardianLinks: [],
    });

    await expect(
      resolveCheckoutPayer('u-atleta', undefined, { planTarget: 'GESTOR_CT' }),
    ).rejects.toThrow(/Apenas gestores ativos/i);
  });

  it('aplica hierarquia PF Opção A: COACH cobre ATLETA, mas ATLETA_PRO não cobre TREINADOR', async () => {
    expect(doesPlanCoverTarget('ATLETA_PRO', 'TREINADOR_PARTICULAR')).toBe(false);
    expect(doesPlanCoverTarget('ATLETA_PRO', 'ATLETA_INDEPENDENTE')).toBe(true);
    expect(doesPlanCoverTarget('COACH_START', 'TREINADOR_PARTICULAR')).toBe(true);
    expect(doesPlanCoverTarget('COACH_PRO', 'ATLETA_INDEPENDENTE')).toBe(true);

    (mockPrisma.subscription.findMany as jest.Mock).mockResolvedValueOnce([
      { id: 's-1', planTier: 'ATLETA_PRO' },
    ]);
    expect(await hasPersonalActiveSubscription('u-1', 'TREINADOR_PARTICULAR')).toBe(false);

    (mockPrisma.subscription.findMany as jest.Mock).mockResolvedValueOnce([
      { id: 's-2', planTier: 'COACH_START' },
    ]);
    expect(await hasPersonalActiveSubscription('u-1', 'ATLETA_INDEPENDENTE')).toBe(true);
  });
});
