jest.mock('@/lib/prisma', () => ({
  prisma: { match: { findMany: jest.fn() } },
}));

jest.mock('@/lib/server-cache.logic', () => ({
  cachedQuery: jest.fn(() => jest.fn().mockResolvedValue([])),
  safeRevalidateTag: jest.fn(),
}));

import { prisma } from '@/lib/prisma';
import { cachedQuery } from '@/lib/server-cache.logic';
import { listPublicPool, PUBLIC_MATCH_POOL_TAG } from '../pool-list.logic';

const mockCachedFn = (cachedQuery as jest.Mock).mock.results[0].value as jest.Mock;
const initialCachedQueryArgs = (cachedQuery as jest.Mock).mock.calls[0];

describe('listPublicPool cache boundaries', () => {
  beforeEach(() => {
    mockCachedFn.mockClear();
    mockCachedFn.mockResolvedValue([]);
    (prisma.match.findMany as jest.Mock).mockClear();
    (prisma.match.findMany as jest.Mock).mockResolvedValue([]);
  });

  it('registra cache apenas com tag public-match-pool e revalidate 30s', () => {
    expect(initialCachedQueryArgs).toEqual([
      expect.any(Function),
      ['public-match-pool-p1'],
      { revalidate: 30, tags: [PUBLIC_MATCH_POOL_TAG] },
    ]);
  });

  it('usa cache na primeira página padrão (sem cursor, limit 20)', async () => {
    await listPublicPool({ limit: 20 });
    expect(mockCachedFn).toHaveBeenCalledTimes(1);
    expect(prisma.match.findMany).not.toHaveBeenCalled();
  });

  it('consulta banco direto quando cursor é informado', async () => {
    await listPublicPool({ cursor: 'abc', limit: 20 });
    expect(mockCachedFn).not.toHaveBeenCalled();
    expect(prisma.match.findMany).toHaveBeenCalledTimes(1);
  });

  it('consulta banco direto quando limit difere de 20', async () => {
    await listPublicPool({ limit: 10 });
    expect(mockCachedFn).not.toHaveBeenCalled();
    expect(prisma.match.findMany).toHaveBeenCalledTimes(1);
  });
});
