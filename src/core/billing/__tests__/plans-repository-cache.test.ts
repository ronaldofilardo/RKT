const mockSafeRevalidateTag = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    plan: { findMany: jest.fn(), create: jest.fn(), upsert: jest.fn() },
  },
}));

jest.mock('@/lib/server-cache.logic', () => ({
  cachedQuery: (fn: unknown) => fn,
  safeRevalidateTag: (tag: string) => mockSafeRevalidateTag(tag),
}));

import { prisma } from '@/lib/prisma';
import { BILLING_PLANS } from '../billing-plans';
import {
  BILLING_PLANS_CACHE_TAG,
  fetchAllPlans,
  queryPlansFromDb,
  savePlan,
} from '../plans-repository';

describe('plans-repository caching & error propagation', () => {
  beforeEach(() => jest.clearAllMocks());

  it('queryPlansFromDb propaga erro do banco para nunca cachear fallback', async () => {
    (prisma.plan.findMany as jest.Mock).mockRejectedValueOnce(new Error('Neon offline'));
    await expect(queryPlansFromDb()).rejects.toThrow('Neon offline');
  });

  it('fetchAllPlans aplica fallback BILLING_PLANS fora da função cacheada', async () => {
    (prisma.plan.findMany as jest.Mock).mockRejectedValueOnce(new Error('Neon offline'));
    const plans = await fetchAllPlans();
    expect(plans).toEqual(BILLING_PLANS);
  });

  it('savePlan invalida tag billing-plans após upsert', async () => {
    (prisma.plan.upsert as jest.Mock).mockResolvedValueOnce({
      tierCode: 'PRO', name: 'Pro', target: 'ATLETA_INDEPENDENTE',
      monthlyPrice: 29.9, yearlyPrice: 299, quotaAthletes: 1, quotaCoaches: 0,
      quotaMatches: null, tooltip: '', features: [], isActive: true,
    });
    await savePlan({
      tierCode: 'PRO', name: 'Pro', target: 'ATLETA_INDEPENDENTE',
      monthlyPrice: 29.9, yearlyPrice: 299,
    });
    expect(mockSafeRevalidateTag).toHaveBeenCalledWith(BILLING_PLANS_CACHE_TAG);
  });
});
