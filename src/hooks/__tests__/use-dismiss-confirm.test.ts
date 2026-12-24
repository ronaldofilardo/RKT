/** @jest-environment jsdom */
import { renderHook, act } from '@testing-library/react';
import { useDismissConfirm } from '../use-dismiss-confirm';

describe('useDismissConfirm', () => {
  it('abre confirmação ao solicitar descarte e fecha ao cancelar sem acionar onClose', () => {
    const onClose = jest.fn();
    const { result } = renderHook(() => useDismissConfirm({ onClose }));

    act(() => result.current.requestDismiss());
    expect(result.current.isConfirmOpen).toBe(true);
    expect(onClose).not.toHaveBeenCalled();

    act(() => result.current.cancelDismiss());
    expect(result.current.isConfirmOpen).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('aciona onClose e fecha confirmação ao confirmar descarte', () => {
    const onClose = jest.fn();
    const { result } = renderHook(() => useDismissConfirm({ onClose }));

    act(() => result.current.requestDismiss());
    act(() => result.current.confirmDismiss());

    expect(result.current.isConfirmOpen).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ignora solicitação enquanto isBusy for verdadeiro', () => {
    const onClose = jest.fn();
    const { result } = renderHook(() => useDismissConfirm({ onClose, isBusy: true }));

    act(() => result.current.requestDismiss());
    expect(result.current.isConfirmOpen).toBe(false);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('fecha direto sem confirmar quando enabled for falso', () => {
    const onClose = jest.fn();
    const { result } = renderHook(() => useDismissConfirm({ onClose, enabled: false }));

    act(() => result.current.requestDismiss());
    expect(result.current.isConfirmOpen).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
