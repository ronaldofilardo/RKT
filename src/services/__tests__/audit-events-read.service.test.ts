const mockFindMany = jest.fn();

jest.mock('@/lib/prisma', () => ({
  prisma: {
    auditLog: {
      findMany: (...args: unknown[]) => mockFindMany(...args),
    },
  },
}));

import { listAuditEvents } from '../audit-events-read.service';

describe('audit-events-read.service', () => {
  beforeEach(() => jest.clearAllMocks());

  it('retorna nextCursor quando existem mais registros que limit e fatia itens', async () => {
    mockFindMany.mockResolvedValue([
      { id: 'e-1', action: 'MATCH_CREATED' },
      { id: 'e-2', action: 'MATCH_FINISHED' },
      { id: 'e-3', action: 'POINT_VOIDED' },
    ]);

    const result = await listAuditEvents({
      limit: 2,
      domain: 'MATCH',
      ctId: 'ct-1',
      from: '2026-12-01',
      to: '2026-12-05',
      q: 'MATCH',
    });

    expect(result.items).toHaveLength(2);
    expect(result.nextCursor).toBe('e-2');
    expect(mockFindMany).toHaveBeenCalledWith(expect.objectContaining({
      take: 3,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      where: expect.objectContaining({
        ctId: 'ct-1',
        createdAt: {
          gte: new Date('2026-12-01T00:00:00.000Z'),
          lte: new Date('2026-12-05T23:59:59.999Z'),
        },
        action: { in: expect.arrayContaining(['MATCH_CREATED', 'POINT_VOIDED']) },
      }),
    }));
  });

  it('repassa cursor e retorna nextCursor null ao atingir o fim', async () => {
    mockFindMany.mockResolvedValue([{ id: 'e-10', action: 'USER_LOGIN' }]);

    const result = await listAuditEvents({ limit: 50, cursor: 'e-9', action: 'USER_LOGIN' });

    expect(result.items).toHaveLength(1);
    expect(result.nextCursor).toBeNull();
    expect(mockFindMany).toHaveBeenCalledWith(expect.objectContaining({
      cursor: { id: 'e-9' },
      skip: 1,
      where: expect.objectContaining({ action: 'USER_LOGIN' }),
    }));
  });
});
