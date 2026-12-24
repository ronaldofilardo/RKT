const mockFindMany = jest.fn();
const mockUpdateMany = jest.fn();
const mockCancelAsaas = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    subscription: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      updateMany: (...args: unknown[]) => mockUpdateMany(...args),
    },
  },
}));

jest.mock('@/lib/asaas/asaas-subscription.service', () => ({
  cancelarAssinaturaAsaas: (...args: unknown[]) => mockCancelAsaas(...args),
}));

jest.mock('@/lib/logger', () => ({ logger: { warn: jest.fn(), error: jest.fn(), info: jest.fn() } }));

import { formatBrtDate, replaceExistingSubscriptions } from '../checkout-replace.logic';

describe('checkout-replace.logic', () => {
  beforeEach(() => jest.clearAllMocks());

  it('formata data no fuso America/Sao_Paulo', () => {
    expect(formatBrtDate(new Date('2026-12-25T01:30:00.000Z'))).toBe('2026-12-24');
  });

  it('cancela assinaturas anteriores no Asaas e no banco local por escopo de CT', async () => {
    mockFindMany.mockResolvedValue([{ id: 'sub-old', asaasSubscriptionId: 'asaas-1' }]);
    mockCancelAsaas.mockResolvedValue({ deleted: true });
    mockUpdateMany.mockResolvedValue({ count: 1 });

    await replaceExistingSubscriptions('user-1', {
      isCt: true, ctId: 'ct-1', playerId: null,
    } as any);

    expect(mockCancelAsaas).toHaveBeenCalledWith('asaas-1');
    expect(mockUpdateMany).toHaveBeenCalledWith({
      where: { ctId: 'ct-1', status: { in: ['TRIAL', 'ACTIVE'] } },
      data: { status: 'CANCELED', rescissionReason: 'REPLACED_BY_NEW_CHECKOUT' },
    });
  });

  it('usa escopo pessoal quando não é CT nem playerId', async () => {
    mockFindMany.mockResolvedValue([]);
    mockUpdateMany.mockResolvedValue({ count: 0 });

    await replaceExistingSubscriptions('user-2', {
      isCt: false, ctId: null, playerId: null,
    } as any);

    expect(mockFindMany).toHaveBeenCalledWith({
      where: { userId: 'user-2', ctId: null, playerId: null, status: { in: ['TRIAL', 'ACTIVE'] } },
      select: { id: true, asaasSubscriptionId: true },
    });
  });
});
