jest.mock('@/lib/prisma', () => ({
  prisma: { $queryRaw: jest.fn() },
}));

import { prisma } from '@/lib/prisma';
import { computeFeedFingerprint, getFeedAggregation } from '../spectator-feed.fingerprint';

const mockQueryRaw = prisma.$queryRaw as jest.Mock;

describe('getFeedAggregation single-query parity', () => {
  beforeEach(() => jest.clearAllMocks());

  it('mapeia BigInt, Date e escalares preservando o formato de rev', async () => {
    const matchUpd = new Date('2026-12-30T10:00:00.000Z');
    const ptUpd = new Date('2026-12-30T10:01:00.000Z');
    const hb = new Date('2026-12-30T10:02:00.000Z');

    mockQueryRaw.mockResolvedValueOnce([
      {
        id: 'm-1',
        state: 'IN_PROGRESS',
        version: 4,
        updatedAt: matchUpd,
        pointCount: BigInt(12),
        maxSeq: 12,
        maxPtUpd: ptUpd,
        lastReceivedAt: ptUpd,
        lastHeartbeatAt: hb,
        annotatorName: 'Ana Silva',
        hasActiveSession: true,
        lastSessionChangeAt: hb,
        scoreEditCount: BigInt(2),
      },
    ]);

    const agg = await getFeedAggregation('m-1');
    expect(agg).toEqual({
      match: { id: 'm-1', state: 'IN_PROGRESS', version: 4, updatedAt: matchUpd },
      pointCount: 12,
      maxSeq: 12,
      maxPtUpdMs: ptUpd.getTime(),
      lastReceivedAt: ptUpd,
      lastHeartbeatAt: hb,
      annotatorName: 'Ana Silva',
      hasActiveSession: true,
      lastSessionChangeAt: hb,
      scoreEditCount: 2,
    });
    expect(computeFeedFingerprint(agg!)).toBe(
      `4_IN_PROGRESS_12_12_${ptUpd.getTime()}_${matchUpd.getTime()}_2_Ana%20Silva`,
    );
  });

  it('retorna null quando partida não existe', async () => {
    mockQueryRaw.mockResolvedValueOnce([]);
    await expect(getFeedAggregation('m-missing')).resolves.toBeNull();
  });
});
