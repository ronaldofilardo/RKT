import { checkConcurrencyLimit, releaseConcurrencySlot, withConcurrencyLimit } from '../concurrency-limiter';

describe('concurrency-limiter (Onda 2 Fatia 3)', () => {
  it('permite até o limite, bloqueia ao atingir 20 e libera ao chamar releaseConcurrencySlot', async () => {
    const endpoint = 'GET:/api/matches/[id]/events';
    const key = 'test-key-1';

    await Promise.all(Array.from({ length: 20 }).map(() => checkConcurrencyLimit(key, endpoint)));
    const blocked = await checkConcurrencyLimit(key, endpoint);
    expect(blocked.allowed).toBe(false);
    expect(blocked.current).toBe(20);

    releaseConcurrencySlot(key, endpoint);
    const afterRelease = await checkConcurrencyLimit(key, endpoint);
    expect(afterRelease.allowed).toBe(true);
    expect(afterRelease.current).toBe(20);

    Array.from({ length: 20 }).forEach(() => releaseConcurrencySlot(key, endpoint));
  });

  it('withConcurrencyLimit libera o slot mesmo quando o handler rejeita', async () => {
    const endpoint = 'GET:/api/matches/[id]/events';
    const key = 'test-key-err';

    await expect(
      withConcurrencyLimit(endpoint, key, async () => {
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');

    const next = await checkConcurrencyLimit(key, endpoint);
    expect(next.allowed).toBe(true);
    expect(next.current).toBe(1);
    releaseConcurrencySlot(key, endpoint);
  });
});
