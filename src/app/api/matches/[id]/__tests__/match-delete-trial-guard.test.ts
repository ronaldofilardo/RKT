import { assertNotTrialOnDelete } from '../match-delete-trial-guard.logic';
import { prisma } from '@/lib/prisma';
import { resolveUserBillingState } from '@/app/api/auth/me/me-billing.logic';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
    match: { count: jest.fn() },
  },
}));
jest.mock('@/app/api/auth/me/me-billing.logic', () => ({
  resolveUserBillingState: jest.fn(),
}));

describe('match-delete-trial-guard (B-13)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('bloqueia exclusão (403 TRIAL_DELETE_FORBIDDEN) quando conta pessoal está em degustação', async () => {
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      createdAt: new Date(), role: 'ANNOTATOR', billingExempt: false, athleteProfile: null, memberships: [],
    });
    (resolveUserBillingState as jest.Mock).mockResolvedValueOnce({ status: 'FREE_TRIAL' });

    const res = await assertNotTrialOnDelete('u-1', null);
    expect(res?.status).toBe(403);
    const json = await res?.json();
    expect(json.error).toBe('TRIAL_DELETE_FORBIDDEN');
  });

  it('permite exclusão quando conta ou CT tem assinatura ativa', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValueOnce({
      createdAt: new Date('2025-01-01'),
      billingExempt: false,
      billingExemptRevokedAt: null,
      subscriptions: [{ status: 'ACTIVE', pastDueSince: null }],
    });

    const res = await assertNotTrialOnDelete('u-gestor', 'ct-1');
    expect(res).toBeNull();
  });

  it('bloqueia exclusão quando CT está em período de degustação de 30 dias', async () => {
    (prisma.trainingCenter.findUnique as jest.Mock).mockResolvedValueOnce({
      createdAt: new Date(),
      billingExempt: false,
      billingExemptRevokedAt: null,
      subscriptions: [],
    });

    const res = await assertNotTrialOnDelete('u-gestor', 'ct-1');
    expect(res?.status).toBe(403);
  });
});
