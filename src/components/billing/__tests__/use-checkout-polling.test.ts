/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { useCheckoutPolling } from '../use-checkout-polling';

describe('useCheckoutPolling', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('pausa polling quando document.visibilityState está hidden', async () => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    global.fetch = jest.fn() as unknown as typeof fetch;

    renderHook(() => useCheckoutPolling('sub-1', false, jest.fn(), jest.fn()));
    await act(async () => { await jest.advanceTimersByTimeAsync(6100); });

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('evita requisições sobrepostas enquanto inFlight é true', async () => {
    let resolveFetch!: (val: unknown) => void;
    global.fetch = jest.fn(() => new Promise((r) => { resolveFetch = r; })) as unknown as typeof fetch;

    renderHook(() => useCheckoutPolling('sub-1', false, jest.fn(), jest.fn()));
    await act(async () => { await jest.advanceTimersByTimeAsync(3100); });
    expect(global.fetch).toHaveBeenCalledTimes(1);

    await act(async () => { await jest.advanceTimersByTimeAsync(3100); });
    expect(global.fetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolveFetch({ ok: true, json: async () => ({ isPaid: false }) });
      await Promise.resolve();
    });
  });

  it('chama onPaid e onSuccess quando pagamento é confirmado', async () => {
    const onPaid = jest.fn();
    const onSuccess = jest.fn();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ isPaid: true }),
    }) as unknown as typeof fetch;

    renderHook(() => useCheckoutPolling('sub-1', false, onPaid, onSuccess));
    await act(async () => { await jest.advanceTimersByTimeAsync(3100); });
    expect(onPaid).toHaveBeenCalledTimes(1);

    await act(async () => { await jest.advanceTimersByTimeAsync(2100); });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });
});
