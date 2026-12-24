/** @jest-environment jsdom */
import { act, renderHook } from '@testing-library/react';
import { usePiqueToggle } from '../use-pique-toggle';

describe('usePiqueToggle — confirmação ao ativar', () => {
  it('abre confirmação ao tentar ativar e cancela sem ativar', () => {
    const onEnable = jest.fn();
    const { result } = renderHook(() => usePiqueToggle({ onEnable }));

    act(() => result.current.onPiqueToggle());
    expect(result.current.isConfirmOpen).toBe(true);
    expect(result.current.piqueEnabled).toBe(false);

    act(() => result.current.cancelEnable());
    expect(result.current.isConfirmOpen).toBe(false);
    expect(result.current.piqueEnabled).toBe(false);
    expect(onEnable).not.toHaveBeenCalled();
  });

  it('ativa ao confirmar e desativa direto sem modal disparando onDisable', () => {
    const onEnable = jest.fn();
    const onDisable = jest.fn();
    const { result } = renderHook(() => usePiqueToggle({ onEnable, onDisable }));

    act(() => result.current.onPiqueToggle());
    act(() => result.current.confirmEnable());
    expect(result.current.piqueEnabled).toBe(true);
    expect(result.current.isConfirmOpen).toBe(false);
    expect(onEnable).toHaveBeenCalledTimes(1);

    act(() => result.current.onPiqueToggle());
    expect(result.current.piqueEnabled).toBe(false);
    expect(result.current.isConfirmOpen).toBe(false);
    expect(onDisable).toHaveBeenCalledTimes(1);
  });
});
