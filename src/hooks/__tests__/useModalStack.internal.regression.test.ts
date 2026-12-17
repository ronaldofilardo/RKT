/**
 * @jest-environment jsdom
 */
jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  useRouter: jest.fn(),
  usePathname: jest.fn(),
}));

import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react-dom/test-utils';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { useModalStack } from '@/hooks/useModalStack';

const mockSearchParams = useSearchParams as jest.MockedFunction<typeof useSearchParams>;
const mockRouter = useRouter as jest.MockedFunction<typeof useRouter>;
const mockPathname = usePathname as jest.MockedFunction<typeof usePathname>;

function createEmptySearchParams() {
  return {
    get: jest.fn(() => null),
    toString: jest.fn(() => ''),
    entries: jest.fn(() => [][Symbol.iterator]()),
    forEach: jest.fn(),
  } as any;
}

function renderInternalModalHook() {
  const result = { current: null as any };
  const container = document.createElement('div');
  const root = createRoot(container);

  function TestComponent() {
    result.current = useModalStack({ mode: 'internal' });
    return null;
  }

  act(() => { root.render(React.createElement(TestComponent)); });
  return {
    result,
    rerender: () => act(() => { root.render(React.createElement(TestComponent)); }),
    unmount: () => act(() => { root.unmount(); }),
  };
}

describe('useModalStack (mode: internal) — regressão', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.history.replaceState({}, '', '/match/m1/scoring');
    mockSearchParams.mockReturnValue(createEmptySearchParams());
    mockRouter.mockReturnValue({ push: jest.fn(), replace: jest.fn(), back: jest.fn() } as any);
    mockPathname.mockReturnValue('/match/m1/scoring');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('preserva activeModal e winner mesmo enquanto useSearchParams está atrasado', () => {
    const { result, rerender, unmount } = renderInternalModalHook();

    act(() => {
      result.current.open('point-details', { winner: 'player1' });
    });
    rerender();

    expect(result.current.activeModal).toBe('point-details');
    expect(result.current.modalParams).toEqual({ winner: 'player1' });
    unmount();
  });

  it('close após setup não deixa setup preso no histórico interno', () => {
    const { result, unmount } = renderInternalModalHook();

    act(() => { result.current.open('setup'); });
    act(() => { result.current.close(); });
    act(() => { result.current.open('point-details', { winner: 'player2' }); });
    act(() => { result.current.close(); });

    expect(result.current.activeModal).toBeNull();
    expect(result.current.modalParams).toEqual({});
    unmount();
  });

  it('close remove parâmetros anteriores do modal da URL', () => {
    const replaceSpy = jest.spyOn(window.history, 'replaceState');
    const { result, unmount } = renderInternalModalHook();

    act(() => { result.current.open('point-details', { winner: 'player1' }); });
    act(() => { result.current.close(); });

    expect(replaceSpy).toHaveBeenLastCalledWith({ modal: null, params: {} }, '', '/match/m1/scoring');
    expect(window.location.search).toBe('');
    unmount();
  });

  it('closeAll remove parâmetros anteriores do modal da URL', () => {
    const replaceSpy = jest.spyOn(window.history, 'replaceState');
    const { result, unmount } = renderInternalModalHook();

    act(() => { result.current.open('point-details', { winner: 'player2', rallyLength: '3' }); });
    act(() => { result.current.closeAll(); });

    expect(replaceSpy).toHaveBeenLastCalledWith({ modal: null, params: {} }, '', '/match/m1/scoring');
    expect(window.location.search).toBe('');
    unmount();
  });
});
