import {
  emitMatchEvent,
  getMatchEventBufferSize,
  getMissedEvents,
  pruneStaleBuffers,
} from '../match-events';

describe('match-events buffer bounding (V-09)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('evicta buffers expirados por TTL', () => {
    const base = 1_700_000_000_000;
    jest.spyOn(Date, 'now').mockReturnValue(base);
    emitMatchEvent('ttl-match-1', 'point_scored', { p: 1 });
    expect(getMatchEventBufferSize()).toBeGreaterThanOrEqual(1);

    pruneStaleBuffers(base + 16 * 60 * 1000);
    expect(getMatchEventBufferSize()).toBe(0);
    expect(getMissedEvents('ttl-match-1', 'any')).toEqual([]);
  });

  it('impõe teto máximo de partidas no buffer em memória', () => {
    const base = 1_700_000_100_000;
    const nowSpy = jest.spyOn(Date, 'now');
    for (let i = 0; i < 520; i += 1) {
      nowSpy.mockReturnValue(base + i);
      emitMatchEvent(`cap-match-${i}`, 'point_scored', { i });
    }
    expect(getMatchEventBufferSize()).toBeLessThanOrEqual(501);
    pruneStaleBuffers(base + 520);
    expect(getMatchEventBufferSize()).toBeLessThanOrEqual(500);
    pruneStaleBuffers(base + 20 * 60 * 1000);
  });
});
