import { computeFeedFingerprint, type FeedAggregation } from '../spectator-feed.fingerprint';

const baseAgg: FeedAggregation = {
  match: { id: 'm1', state: 'IN_PROGRESS', version: 5, updatedAt: new Date('2026-12-24T10:00:00Z') },
  pointCount: 10,
  maxSeq: 10,
  maxPtUpdMs: 1700000000000,
  lastReceivedAt: new Date('2026-12-24T10:00:00Z'),
  lastHeartbeatAt: new Date('2026-12-24T10:00:00Z'),
  annotatorName: 'Maria',
  hasActiveSession: true,
  lastSessionChangeAt: new Date('2026-12-24T10:00:00Z'),
  scoreEditCount: 0,
};

describe('computeFeedFingerprint', () => {
  it('mantém o mesmo rev quando apenas lastHeartbeatAt ou lastSessionChangeAt mudam', () => {
    const rev1 = computeFeedFingerprint(baseAgg);
    const rev2 = computeFeedFingerprint({
      ...baseAgg,
      lastHeartbeatAt: new Date('2026-12-24T10:05:00Z'),
      lastSessionChangeAt: new Date('2026-12-24T10:05:00Z'),
    });
    expect(rev2).toBe(rev1);
  });

  it('altera o rev quando muda ponto, edição de placar, anotador ou estado', () => {
    const base = computeFeedFingerprint(baseAgg);
    expect(computeFeedFingerprint({ ...baseAgg, pointCount: 11 })).not.toBe(base);
    expect(computeFeedFingerprint({ ...baseAgg, scoreEditCount: 1 })).not.toBe(base);
    expect(computeFeedFingerprint({ ...baseAgg, annotatorName: 'João' })).not.toBe(base);
    expect(computeFeedFingerprint({ ...baseAgg, match: { ...baseAgg.match!, state: 'PAUSED' } })).not.toBe(base);
  });
});
