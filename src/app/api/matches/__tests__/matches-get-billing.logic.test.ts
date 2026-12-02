import { isMatchReadOnlyExpired } from '../matches-get-billing.logic';
import { resolveCtAccessLevel } from '@/services/ct-billing-guard';

jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findUnique: jest.fn() },
    user: { findUnique: jest.fn() },
  },
}));

jest.mock('@/services/ct-billing-guard', () => ({
  resolveCtAccessLevel: jest.fn(),
}));

jest.mock('@/app/api/auth/me/me-billing.logic', () => ({
  resolveUserBillingState: jest.fn(),
}));

describe('isMatchReadOnlyExpired', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('retorna true quando contexto de CT está READ_ONLY (degustação encerrada)', async () => {
    (resolveCtAccessLevel as jest.Mock).mockResolvedValueOnce('READ_ONLY');

    const result = await isMatchReadOnlyExpired({
      id: 'u-1',
      role: 'ANNOTATOR',
      contextId: 'ct-1',
      activeArea: 'TREINADOR_CLUBE',
    });

    expect(result).toBe(true);
  });

  it('retorna false para ADMIN', async () => {
    const result = await isMatchReadOnlyExpired({
      id: 'admin-1',
      role: 'ADMIN',
      contextId: 'ct-1',
    });

    expect(result).toBe(false);
    expect(resolveCtAccessLevel).not.toHaveBeenCalled();
  });
});
