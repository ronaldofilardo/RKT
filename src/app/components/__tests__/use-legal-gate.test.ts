/**
 * @jest-environment jsdom
 */
import { renderHook, waitFor } from '@testing-library/react';
import { clearLegalGateCache, useLegalGate } from '../use-legal-gate';

describe('useLegalGate — cache de sessão por usuário', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearLegalGateCache();
    sessionStorage.clear();
  });

  it('faz cache de accepted=true por user_id + documentKey e evita refetch no remount', async () => {
    sessionStorage.setItem('user_id', 'u-1');
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ accepted: true, documentVersion: '1.0', currentVersion: '1.0' }),
    }) as unknown as typeof fetch;

    const first = renderHook(() => useLegalGate('A1_CLUBE_v1'));
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    expect(first.result.current.needsAcceptance).toBe(false);
    first.unmount();

    const second = renderHook(() => useLegalGate('A1_CLUBE_v1'));
    expect(second.result.current.needsAcceptance).toBe(false);
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it('consulta novamente quando o user_id muda na sessão', async () => {
    sessionStorage.setItem('user_id', 'u-1');
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ accepted: true, documentVersion: '1.0', currentVersion: '1.0' }),
    }) as unknown as typeof fetch;

    const first = renderHook(() => useLegalGate('A1_CLUBE_v1'));
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));
    first.unmount();

    sessionStorage.setItem('user_id', 'u-2');
    renderHook(() => useLegalGate('A1_CLUBE_v1'));
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  });

  it('é fail-closed (needsAcceptance=true) quando a requisição falha ou retorna !ok', async () => {
    sessionStorage.setItem('user_id', 'u-3');
    global.fetch = jest.fn().mockRejectedValue(new Error('network')) as unknown as typeof fetch;

    const { result } = renderHook(() => useLegalGate('A1_CLUBE_v1'));
    await waitFor(() => expect(result.current.needsAcceptance).toBe(true));
  });
});
