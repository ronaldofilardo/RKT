jest.mock('@/lib/prisma', () => ({
  prisma: {
    match: {
      findFirst: jest.fn(),
    },
    $queryRaw: jest.fn(),
  },
}));

jest.mock('@/services/accessService', () => ({
  getActor: jest.fn(),
}));

import { prisma } from '@/lib/prisma';
import { buildFullSpectatorView } from '../spectator-feed.builder';
import { canUserAccessCircleMatch } from '../spectator-visibility.logic';
import { getFeedAggregation } from '../spectator-feed.fingerprint';

const mockFindFirst = prisma.match.findFirst as jest.Mock;
const mockQueryRaw = prisma.$queryRaw as jest.Mock;

describe('Spectator ignora partidas soft-deleted', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFindFirst.mockResolvedValue(null);
    mockQueryRaw.mockResolvedValue([]);
  });

  it('buildFullSpectatorView filtra deletedAt: null e retorna null', async () => {
    const view = await buildFullSpectatorView({ matchId: 'm-del' });
    expect(view).toBeNull();
    expect(mockFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'm-del', deletedAt: null } }),
    );
  });

  it('canUserAccessCircleMatch filtra deletedAt: null e retorna false', async () => {
    const allowed = await canUserAccessCircleMatch('m-del', 'u-1');
    expect(allowed).toBe(false);
    expect(mockFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'm-del', deletedAt: null } }),
    );
  });

  it('getFeedAggregation filtra deletedAt IS NULL e retorna null', async () => {
    const agg = await getFeedAggregation('m-del');
    expect(agg).toBeNull();
    expect(mockQueryRaw).toHaveBeenCalledTimes(1);
    const sqlText = (mockQueryRaw.mock.calls[0][0] as readonly string[]).join(' ');
    expect(sqlText).toContain('"deletedAt" IS NULL');
    expect(mockQueryRaw.mock.calls[0][1]).toBe('m-del');
  });
});
