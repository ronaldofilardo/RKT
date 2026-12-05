const mockVersionFindMany = jest.fn();
const mockVersionFindFirst = jest.fn();
const mockAcceptanceFindMany = jest.fn();
const mockUserFindMany = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    termsVersion: {
      findMany: (...args: unknown[]) => mockVersionFindMany(...args),
      findFirst: (...args: unknown[]) => mockVersionFindFirst(...args),
    },
    termsAcceptance: {
      findMany: (...args: unknown[]) => mockAcceptanceFindMany(...args),
    },
    user: {
      findMany: (...args: unknown[]) => mockUserFindMany(...args),
    },
  },
}));

import { listPendingTermsUsers, listTermsAudit } from '../audit-terms-read.service';

describe('audit-terms-read.service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('lista catálogo de versões e aceites filtrados por kind/version', async () => {
    mockVersionFindMany.mockResolvedValue([{ id: 'tv-1', kind: 'TERMOS', version: 'v2.0', _count: { acceptances: 5 } }]);
    mockAcceptanceFindMany.mockResolvedValue([{ id: 'ta-1', userId: 'u-1' }, { id: 'ta-2', userId: 'u-2' }]);

    const result = await listTermsAudit({ limit: 1, kind: 'TERMOS', version: 'v2.0' });

    expect(result.versions).toHaveLength(1);
    expect(result.items).toHaveLength(1);
    expect(result.nextCursor).toBe('ta-1');
  });

  it('retorna lista vazia quando não há versão vigente cadastrada para o kind', async () => {
    mockVersionFindFirst.mockResolvedValue(null);

    const result = await listPendingTermsUsers({ kind: 'RESPONSAVEL', limit: 20 });

    expect(result).toEqual({ currentVersion: null, items: [], nextCursor: null });
    expect(mockUserFindMany).not.toHaveBeenCalled();
  });

  it('lista usuários ativos pendentes de aceite na versão vigente', async () => {
    mockVersionFindFirst.mockResolvedValue({ id: 'tv-2', kind: 'TERMOS', version: 'v2.0', contentHash: 'h-1' });
    mockAcceptanceFindMany.mockResolvedValue([{ userId: 'u-1' }]);
    mockUserFindMany.mockResolvedValue([{ id: 'u-2', name: 'Atleta Pendente', email: 'p@rkt.app', role: 'ATLETA' }]);

    const result = await listPendingTermsUsers({ kind: 'TERMOS', limit: 20, ctId: 'ct-1' });

    expect(result.currentVersion?.id).toBe('tv-2');
    expect(result.items).toHaveLength(1);
    expect(result.nextCursor).toBeNull();
    expect(mockUserFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        isActive: true,
        id: { notIn: ['u-1'] },
        memberships: { some: { ctId: 'ct-1', status: 'ACTIVE' } },
      }),
    }));
  });
});
