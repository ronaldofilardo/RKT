/**
 * @jest-environment jsdom
 *
 * Characterization tests — openTimelineView (useScoringPageChrome).
 *
 * Contexto: o botão "Timeline" foi removido do header da página de scoring
 * (commit 4e71b436) e o gatilho chrome.openTimelineView não tem chamadores
 * em produção — mas o BUG FIX 2026-09-27 vive aqui: buscar o histórico
 * COMPLETO (fetchMatch(true)) ANTES de trocar a view, para a timeline nunca
 * abrir "cortada". Estes testes preservam essa cobertura no nível do hook,
 * substituindo os antigos testes de UI de scoring.page.characterization.
 */
import { renderHook, act } from '@testing-library/react';
import {
  useScoringPageChrome,
  type ScoringPageState,
  type ScoringPageEffects,
  type ScoringPageDerived,
} from '../use-scoring-page-chrome';

const makeState = (overrides: Record<string, unknown> = {}) =>
  ({
    match: {
      format: 'BEST_OF_3',
      player1: { id: 'p1', name: 'Player 1' },
      player2: { id: 'p2', name: 'Player 2' },
    },
    activeModal: null,
    isLoading: false,
    fetchTimelinePoints: jest.fn(async () => {}),
    setViewMode: jest.fn(),
    ...overrides,
  }) as unknown as ScoringPageState;

const makeHandlers = (fetchMatch: jest.Mock) =>
  ({ fetchMatch }) as unknown as ScoringPageEffects;

const makeDerived = () =>
  ({
    timelinePoints: [],
    effectiveScoreState: null,
    editScoreCompletedSets: [],
  }) as unknown as ScoringPageDerived;

describe('useScoringPageChrome - openTimelineView (characterization)', () => {
  it('busca o histórico completo (fetchMatch(true)) e os pontos da timeline ANTES de trocar a view', async () => {
    const order: string[] = [];
    const fetchMatch = jest.fn(async () => {
      order.push('fetchMatch');
    });
    const fetchTimelinePoints = jest.fn(async () => {
      order.push('fetchTimelinePoints');
    });
    const setViewMode = jest.fn((mode: string) => {
      order.push(`setViewMode:${mode}`);
    });
    const state = makeState({ fetchTimelinePoints, setViewMode });

    const { result } = renderHook(() =>
      useScoringPageChrome(state, makeHandlers(fetchMatch), makeDerived()),
    );

    await act(async () => {
      await result.current.openTimelineView();
    });

    expect(fetchMatch).toHaveBeenCalledWith(true);
    expect(order).toEqual([
      'fetchMatch',
      'fetchTimelinePoints',
      'setViewMode:timeline',
    ]);
    expect(result.current.isTimelineLoading).toBe(false);
  });

  it('mantém isTimelineLoading ligado enquanto o fetch está pendente e só troca a view depois', async () => {
    let resolveFetch!: () => void;
    const fetchMatch = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveFetch = resolve;
        }),
    );
    const fetchTimelinePoints = jest.fn(async () => {});
    const setViewMode = jest.fn();
    const state = makeState({ fetchTimelinePoints, setViewMode });

    const { result } = renderHook(() =>
      useScoringPageChrome(state, makeHandlers(fetchMatch), makeDerived()),
    );

    let pending!: Promise<void>;
    act(() => {
      pending = result.current.openTimelineView();
    });

    // Fetch pendente: popup de carregamento ativo e view ainda em "scoring".
    expect(result.current.isTimelineLoading).toBe(true);
    expect(setViewMode).not.toHaveBeenCalled();

    await act(async () => {
      resolveFetch();
      await pending;
    });

    expect(result.current.isTimelineLoading).toBe(false);
    expect(setViewMode).toHaveBeenCalledWith('timeline');
  });
});
