/**
 * @jest-environment jsdom
 */
import { act, renderHook } from '@testing-library/react';
import { useScoringAnnotationFlow } from '../use-scoring-annotation-flow';
import { deriveAnnotationStepFlags } from '../scoring-annotation-flow.logic';
import type { ScoringState } from '@/core/scoring/types';

function makeScore(pointMarker: number): ScoringState {
  return {
    sets: [{ player1: 3, player2: 1, isTiebreak: false, tiebreakScore: null }],
    currentGame: { player1: pointMarker, player2: 3, isDeuce: true, advantage: null, secondServe: false },
    server: 'player1',
    isFinished: false,
    winner: null,
    setsWon: { player1: 0, player2: 0 },
    startedAt: 1000,
    secondServe: false,
  };
}

function makeHandlers() {
  return {
    recordAceDirectly: jest.fn(),
    recordDirectServeError: jest.fn(),
    startServeErrorDetails: jest.fn(),
    confirmServerEffect: jest.fn(),
    confirmServeError: jest.fn(),
  };
}

function setup(initial: { scoreState: ScoringState; activeModal: string | null; pointsCount?: number }) {
  const handlers = makeHandlers();
  const open = jest.fn();
  const close = jest.fn();
  const build = (props: typeof initial) =>
    [
      {
        match: { id: 'm1', format: 'SINGLE_SET_NO_AD', matchType: 'SINGLES', state: 'IN_PROGRESS', initialServerId: 'p1' },
        scoreState: props.scoreState,
        pointsHistory: new Array(props.pointsCount ?? 20).fill('p1'),
        serveErrorState: { serveStep: 'none', firstServeError: null },
        activeModal: props.activeModal,
        open,
        close,
      },
      handlers,
      { isFinished: false, isProcessingPoint: false, isSetupNeeded: false, isMatchPoint: false, effectiveScoreState: props.scoreState },
    ] as unknown as Parameters<typeof useScoringAnnotationFlow>;
  const view = renderHook((props: typeof initial) => useScoringAnnotationFlow(...build(props)), { initialProps: initial });
  return { ...view, handlers, open, close };
}

describe('Onda 11 — Estabilidade das barras de anotação', () => {
  it('reseta fluxo após 21º/22º ponto no 1º saque mesmo com pointsHistory travado em 20', () => {
    const score20 = makeScore(3);
    const r = setup({ scoreState: score20, activeModal: null, pointsCount: 20 });

    act(() => r.result.current.selectHowEnded('WINNER'));
    act(() => r.result.current.selectWhereWinner('sacando'));
    r.rerender({ scoreState: score20, activeModal: 'point-details', pointsCount: 20 });
    expect(r.result.current.isDetails).toBe(true);

    r.rerender({ scoreState: makeScore(4), activeModal: null, pointsCount: 20 });

    expect(r.result.current.isDetails).toBe(false);
    expect(r.result.current.flow.step).toBe('how-ended');
    expect(r.result.current.flow.howEnded).toBeNull();
  });

  it('limpa seleção de ACE direto após 20º ponto quando scoreState avança', () => {
    const r = setup({ scoreState: makeScore(3), activeModal: null, pointsCount: 20 });

    act(() => r.result.current.selectHowEnded('ACE'));
    expect(r.result.current.flow.howEnded).toBe('ACE');

    r.rerender({ scoreState: makeScore(4), activeModal: null, pointsCount: 20 });

    expect(r.result.current.flow.howEnded).toBeNull();
  });

  it('reseta fluxo quando activeModal sai de point-details (popstate) sem mudar scoreState', () => {
    const stableScore = makeScore(3);
    const r = setup({ scoreState: stableScore, activeModal: null, pointsCount: 5 });

    act(() => r.result.current.selectHowEnded('WINNER'));
    act(() => r.result.current.selectWhereWinner('devolvendo'));
    r.rerender({ scoreState: stableScore, activeModal: 'point-details', pointsCount: 5 });
    expect(r.result.current.isDetails).toBe(true);

    r.rerender({ scoreState: stableScore, activeModal: null, pointsCount: 5 });

    expect(r.result.current.isDetails).toBe(false);
    expect(r.result.current.flow.step).toBe('how-ended');
  });

  it('não reseta flow.winner durante RESYNCED_FROM_SERVER com PointDetailsModal aberto (B2)', () => {
    const r = setup({ scoreState: makeScore(3), activeModal: null, pointsCount: 20 });

    act(() => r.result.current.selectHowEnded('WINNER'));
    act(() => r.result.current.selectWhereWinner('devolvendo'));
    r.rerender({ scoreState: makeScore(3), activeModal: 'point-details', pointsCount: 20 });
    expect(r.result.current.flow.winner).toBe('player2');

    r.rerender({ scoreState: makeScore(4), activeModal: 'point-details', pointsCount: 20 });

    expect(r.result.current.flow.winner).toBe('player2');
    expect(r.result.current.flow.step).toBe('details');
  });

  it('invariante deriveAnnotationStepFlags só oculta barras quando activeModal é point-details', () => {
    const stub = { isHowEnded: false, isAceDetails: false, isServeFault: false, isWhereWinner: false, isSelectWinner: false, isDetails: true } as unknown as Parameters<typeof deriveAnnotationStepFlags>[1];
    expect(deriveAnnotationStepFlags(true, stub, null).isDetails).toBe(false);
    expect(deriveAnnotationStepFlags(true, stub, 'point-details').isDetails).toBe(true);
  });
});
