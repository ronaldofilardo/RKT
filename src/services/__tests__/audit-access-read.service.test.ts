const mockFindMany = jest.fn();
const mockGroupBy = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    accessEvent: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
      groupBy: (...args: unknown[]) => mockGroupBy(...args),
    },
  },
}));

import { listAuditAccess } from '../audit-access-read.service';

describe('audit-access-read.service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna itens paginados e resumo groupBy quando não há cursor', async () => {
    mockFindMany.mockResolvedValue([
      { id: 'a-1', event: 'LOGIN_OK' },
      { id: 'a-2', event: 'LOGIN_FAIL' },
    ]);
    mockGroupBy.mockResolvedValue([
      { event: 'LOGIN_OK', _count: { _all: 14 } },
      { event: 'LOGIN_FAIL', _count: { _all: 3 } },
    ]);

    const result = await listAuditAccess({ limit: 1, ctId: 'ct-1', profile: 'TREINADOR' });

    expect(result.items).toHaveLength(1);
    expect(result.nextCursor).toBe('a-1');
    expect(result.summary).toEqual({ LOGIN_OK: 14, LOGIN_FAIL: 3 });
    expect(mockGroupBy).toHaveBeenCalledTimes(1);
  });

  it('omite resumo groupBy durante paginação por cursor', async () => {
    mockFindMany.mockResolvedValue([{ id: 'a-3', event: 'LOGOUT' }]);

    const result = await listAuditAccess({ limit: 20, cursor: 'a-2', event: 'LOGOUT' });

    expect(result.items).toHaveLength(1);
    expect(result.nextCursor).toBeNull();
    expect(result.summary).toBeNull();
    expect(mockGroupBy).not.toHaveBeenCalled();
  });
});
