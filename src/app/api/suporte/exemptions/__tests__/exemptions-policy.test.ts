const mockIsProtected = jest.fn();
const mockCtFindUnique = jest.fn();
const mockUserFindUnique = jest.fn();
const mockExFindUnique = jest.fn();
const mockExUpdateMany = jest.fn();
const mockExCreate = jest.fn();
const mockExUpdate = jest.fn();
const mockCtUpdate = jest.fn();
const mockUserUpdate = jest.fn();
const mockAuditCreate = jest.fn();
const mockSubFindFirst = jest.fn();
const mockNotifCreateMany = jest.fn();

jest.mock('@/app/api/support/access-requests/support-access.logic', () => ({
  isProtectedTarget: (...args: unknown[]) => mockIsProtected(...args),
}));
jest.mock('@/services/ct-billing-guard', () => ({
  invalidateCtAccessCache: jest.fn(),
}));
jest.mock('@/lib/prisma', () => ({
  prisma: {
    trainingCenter: { findUnique: (...a: unknown[]) => mockCtFindUnique(...a), update: (...a: unknown[]) => mockCtUpdate(...a) },
    user: { findUnique: (...a: unknown[]) => mockUserFindUnique(...a), update: (...a: unknown[]) => mockUserUpdate(...a) },
    billingExemption: {
      findUnique: (...a: unknown[]) => mockExFindUnique(...a),
      updateMany: (...a: unknown[]) => mockExUpdateMany(...a),
      create: (...a: unknown[]) => mockExCreate(...a),
      update: (...a: unknown[]) => mockExUpdate(...a),
    },
    auditLog: { create: (...a: unknown[]) => mockAuditCreate(...a) },
    subscription: { findFirst: (...a: unknown[]) => mockSubFindFirst(...a) },
    $transaction: (fn: (tx: unknown) => Promise<unknown>) => fn({
      billingExemption: { updateMany: mockExUpdateMany, create: mockExCreate, update: mockExUpdate },
      trainingCenter: { update: mockCtUpdate },
      user: { update: mockUserUpdate },
      auditLog: { create: mockAuditCreate },
      notification: { createMany: mockNotifCreateMany },
    }),
  },
}));

import { grantBillingExemption } from '../exemptions-grant.logic';
import { revokeBillingExemption } from '../exemptions-revoke.logic';

describe('Política de Isenção — Grant & Revoke (Suporte)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsProtected.mockResolvedValue(false);
    mockUserFindUnique.mockResolvedValue({ id: 'u-target' });
    mockSubFindFirst.mockResolvedValue(null);
    mockExCreate.mockImplementation(({ data }: { data: Record<string, unknown> }) => Promise.resolve({ id: 'ex-new', ...data }));
    mockExUpdate.mockImplementation(({ data }: { data: Record<string, unknown> }) => Promise.resolve({ id: 'ex-1', ...data }));
  });

  it('bloqueia auto-isenção e alvos SUPORTE/ADMIN', async () => {
    await expect(grantBillingExemption('u-sup', {
      targetType: 'USER', targetId: 'u-sup', reasonCode: 'COURTESY',
      accessGrant: { timeEnabled: true, cycleDays: 30, autoRenew: true, matchesEnabled: false },
    })).rejects.toMatchObject({ status: 403, message: expect.stringMatching(/si mesmo/) });

    mockIsProtected.mockResolvedValueOnce(true);
    await expect(grantBillingExemption('u-sup', {
      targetType: 'USER', targetId: 'u-adm', reasonCode: 'COURTESY',
      accessGrant: { timeEnabled: true, cycleDays: 30, autoRenew: true, matchesEnabled: false },
    })).rejects.toMatchObject({ status: 403, message: expect.stringMatching(/Suporte e Administração/) });
  });

  it('revoga imediatamente definindo trialExpiredAt (D+0 LGPD) e billingExempt=false', async () => {
    mockExFindUnique.mockResolvedValueOnce({
      id: 'ex-1', targetType: 'USER', userId: 'u-target', ctId: null, layer: 'ACCESS_GRANT',
      status: 'ACTIVE', timeEnabled: true, cycleDays: 30, autoRenew: true, grantedAt: new Date(),
    });

    await revokeBillingExemption('u-sup', 'ex-1', { revokeMode: 'IMMEDIATE' });

    expect(mockExUpdate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: 'REVOKED', revokeMode: 'IMMEDIATE' }),
    }));
    expect(mockUserUpdate).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'u-target' },
      data: expect.objectContaining({ billingExempt: false, trialExpiredAt: expect.any(Date) }),
    }));
  });

  it('permite encerrar ao fim do ciclo atual (D1) desligando autoRenew sem cortar imediatamente', async () => {
    mockExFindUnique.mockResolvedValueOnce({
      id: 'ex-1', targetType: 'CT', ctId: 'ct-1', userId: null, layer: 'ACCESS_GRANT',
      status: 'ACTIVE', timeEnabled: true, cycleDays: 30, autoRenew: true, grantedAt: new Date(),
    });

    await revokeBillingExemption('u-sup', 'ex-1', { revokeMode: 'END_OF_CYCLE' });

    expect(mockExUpdate).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ autoRenew: false, maxCycles: 1, revokeMode: 'END_OF_CYCLE' }),
    }));
    expect(mockCtUpdate).not.toHaveBeenCalled();
  });

  it('bloqueia acesso gratuito (Camada 1) com 409 quando já existe assinatura paga ativa no Asaas', async () => {
    mockSubFindFirst.mockResolvedValueOnce({ id: 'sub-active-1' });
    await expect(grantBillingExemption('u-sup', {
      targetType: 'USER', targetId: 'u-target', reasonCode: 'COURTESY',
      accessGrant: { timeEnabled: true, cycleDays: 30, autoRenew: true, matchesEnabled: false },
    })).rejects.toMatchObject({ status: 409, code: 'ACTIVE_SUBSCRIPTION_CONFLICT' });
  });
});
