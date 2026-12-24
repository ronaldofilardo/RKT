import { fetchSpectatorFeedOnce, isAbortError } from '../spectator-feed-request.logic';

describe('spectator-feed-request.logic', () => {
  afterEach(() => {
    delete (global as { fetch?: unknown }).fetch;
  });

  it('retorna data em 200 e ok=false em 403/404', async () => {
    global.fetch = jest.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ rev: 'r1' }) })
      .mockResolvedValueOnce({ ok: false, status: 403 })
      .mockResolvedValueOnce({ ok: false, status: 404 }) as unknown as typeof fetch;

    expect(await fetchSpectatorFeedOnce('m1', '')).toEqual({ ok: true, status: 200, data: { rev: 'r1' } });
    expect(await fetchSpectatorFeedOnce('m1', 'r1')).toEqual({ ok: false, status: 403 });
    expect(await fetchSpectatorFeedOnce('m1', 'r1')).toEqual({ ok: false, status: 404 });
  });

  it('propaga AbortError em cancelamento externo e timeout', async () => {
    const abortErr = new Error('aborted');
    abortErr.name = 'AbortError';
    global.fetch = jest.fn().mockRejectedValueOnce(abortErr) as unknown as typeof fetch;

    const external = new AbortController();
    external.abort();
    await expect(fetchSpectatorFeedOnce('m1', '', external.signal)).rejects.toThrow('aborted');
    expect(isAbortError(abortErr)).toBe(true);
    expect(isAbortError(new Error('other'))).toBe(false);
  });
});
