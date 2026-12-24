/**
 * @jest-environment jsdom
 */
import { act, renderHook } from '@testing-library/react';
import { formatCountdown, useLoginLockout } from '../use-login-lockout';

describe('useLoginLockout', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it.each([
    [0, '00:00'],
    [9, '00:09'],
    [65, '01:05'],
    [300, '05:00'],
  ])('formata %i segundos como %s', (input, expected) => {
    expect(formatCountdown(input)).toBe(expected);
  });

  it('executa contagem regressiva até liberar o login', () => {
    const { result } = renderHook(() => useLoginLockout());

    act(() => {
      result.current.startLockout(3);
    });
    expect(result.current.isLockedOut).toBe(true);
    expect(result.current.countdown).toBe('00:03');

    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(result.current.countdown).toBe('00:02');

    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(result.current.isLockedOut).toBe(false);
    expect(result.current.countdown).toBe('00:00');
  });
});
