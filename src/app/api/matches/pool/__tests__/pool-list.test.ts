jest.mock('@/lib/prisma', () => ({
  prisma: { match: { findMany: jest.fn() } },
}));

import { prisma } from '@/lib/prisma';
import { listPublicPool } from '../pool-list.logic';

const mockFindMany = prisma.match.findMany as jest.MockedFunction<any>;

describe('listPublicPool', () => {
  beforeEach(() => jest.clearAllMocks());

  it('filtra somente templates públicos não excluídos', async () => {
    mockFindMany.mockResolvedValue([]);

    await listPublicPool({ limit: 20 });

    const args = mockFindMany.mock.calls[0][0];
    expect(args.where).toEqual({ isPublicTemplate: true, deletedAt: null });
    expect(args.take).toBe(20);
    expect(args.orderBy).toEqual([
      { scheduledAt: { sort: 'desc', nulls: 'last' } },
      { createdAt: 'desc' },
    ]);
  });

  it('aplica cursor quando informado', async () => {
    mockFindMany.mockResolvedValue([]);

    await listPublicPool({ cursor: 'last-id', limit: 10 });

    const args = mockFindMany.mock.calls[0][0];
    expect(args.skip).toBe(1);
    expect(args.cursor).toEqual({ id: 'last-id' });
  });

  it('achata o _count de anotações em annotationCount', async () => {
    mockFindMany.mockResolvedValue([
      {
        id: 'tpl-1',
        format: 'BEST_OF_3',
        player1: { id: 'p1', name: 'A', nickname: 'a' },
        player2: { id: 'p2', name: 'B', nickname: null },
        _count: { annotations: 3 },
      },
    ]);

    const [item] = await listPublicPool({ limit: 20 });

    expect(item).toMatchObject({ id: 'tpl-1', annotationCount: 3 });
    expect((item as Record<string, unknown>)._count).toBeUndefined();
  });

  it('pseudonimiza menor e remove nickname/birthDate no pool público', async () => {
    mockFindMany.mockResolvedValue([
      {
        id: 'tpl-minor',
        format: 'BEST_OF_3',
        player1: { id: 'p-m', name: 'João Menor Real', nickname: 'joaozinho', birthDate: new Date('2015-01-01') },
        player2: { id: 'p-a', name: 'Carlos Adulto', nickname: 'carlao', birthDate: new Date('1990-01-01') },
        player1Partner: null,
        player2Partner: null,
        _count: { annotations: 0 },
      },
    ]);

    const [item] = await listPublicPool({ limit: 20 });

    expect(item.player1?.name).not.toContain('João Menor Real');
    expect(item.player1?.nickname).toBeNull();
    expect((item.player1 as Record<string, unknown>).birthDate).toBeUndefined();
    expect(item.player2?.name).toBe('Carlos Adulto');
    expect(item.player2?.nickname).toBe('carlao');
  });
});
