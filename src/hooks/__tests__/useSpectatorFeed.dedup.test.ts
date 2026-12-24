/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { useSpectatorFeed } from '../useSpectatorFeed';

describe('useSpectatorFeed — guarda in-flight e abort no cleanup', () => {
  afterEach(() => {
    delete (global as { fetch?: unknown }).fetch;
  });

  it('não dispara segundo fetch em visibilitychange enquanto requisição está em andamento e aborta no unmount', async () => {
    let capturedSignal: AbortSignal | undefined;
    global.fetch = jest.fn((_url: string, init?: RequestInit) => {
      capturedSignal = init?.signal as AbortSignal | undefined;
      return new Promise(() => undefined);
    }) as unknown as typeof fetch;

    const { unmount } = renderHook(() => useSpectatorFeed('m1', { autoPoll: true, pollIntervalMs: 10_000 }));
    expect(global.fetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      window.dispatchEvent(new Event('online'));
    });
    expect(global.fetch).toHaveBeenCalledTimes(1);

    unmount();
    expect(capturedSignal?.aborted).toBe(true);
  });
});
