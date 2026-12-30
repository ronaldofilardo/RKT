import { createConfirmPointDetails } from '../point-processor.details.logic';
import { createServeAceActions } from '../useScoringHandlers.serve-ace.logic';
import { createServeFaultDirectActions } from '../useScoringHandlers.serve-fault-direct.logic';
import { createServeFaultConfirmActions } from '../useScoringHandlers.serve-fault-confirm.logic';

const staleZone = { x: 10, y: 20, side: 'receiver' as const };
const match = { id: 'm1', player1: { id: 'p1' }, player2: { id: 'p2' } } as never;

function makeServeDeps() {
  const applyPoint = jest.fn(() => Promise.resolve('pt-1'));
  const setFirstServeError = jest.fn();
  return {
    applyPoint,
    setFirstServeError,
    deps: {
      match,
      serveErrorState: { serveStep: 'second', firstServeError: { errorType: 'out', courtZone: staleZone }, pendingServeError: { errorType: 'out', serveStep: 'second' } },
      serverHelpers: { getWinnerId: () => 'p1', getServerId: () => 'p1' },
      modalService: { createAceRallyDetails: () => ({ tipo: 'winner' }), createDoubleFaultRallyDetails: () => ({ tipo: 'dupla_falta' }) },
      applyPoint,
      engineRef: { current: {} },
      debounceTimerRef: { current: null },
      isProcessingRef: { current: false },
      closeAll: jest.fn(),
      setFirstServeError,
      clearFirstServeError: jest.fn(),
      openServeErrorModal: jest.fn(),
      closeServeErrorModal: jest.fn(),
      setServeStep: jest.fn(),
      cancelPendingDebounce: jest.fn(),
    } as never,
  };
}

describe('sem vazamento de firstServeError.courtZone para o ponto final', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('confirmPointDetails não herda courtZone da 1ª falta', () => {
    const applyPoint = jest.fn(() => Promise.resolve('pt-1'));
    const confirm = createConfirmPointDetails({
      match,
      modalParamsRef: { current: { winner: 'player1' } },
      serveErrorState: { serveStep: 'second', firstServeError: { errorType: 'out', courtZone: staleZone } },
      serverHelpers: { getServerId: () => 'p1' },
      closeAll: jest.fn(),
      isProcessingRef: { current: false },
      applyPoint,
      clearFirstServeError: jest.fn(),
      setServeStep: jest.fn(),
      tokenRef: { current: null },
      setError: jest.fn(),
    } as never);

    confirm({ tipo: 'winner', situacao: 'fundo', golpe: 'fh', vencedor: 'sacador', previewBalls: 2 } as never);
    expect(applyPoint).toHaveBeenCalledWith(expect.objectContaining({
      firstFaultDetail: expect.objectContaining({ courtZone: staleZone }),
      rallyDetails: expect.not.objectContaining({ courtZone: expect.anything() }),
    }));
  });

  it('ACE e dupla falta (direto e confirmado) não herdam courtZone da 1ª falta', () => {
    const { deps, applyPoint, setFirstServeError } = makeServeDeps();
    createServeAceActions(deps).recordAceDirectly();
    jest.runAllTimers();
    createServeAceActions(deps).confirmServerEffect('flat', 'T');
    jest.runAllTimers();
    createServeFaultDirectActions(deps).recordDirectServeError('out', 'second');
    jest.runAllTimers();
    createServeFaultConfirmActions(deps).confirmServeError('slice', 'aberto');
    jest.runAllTimers();

    expect(applyPoint).toHaveBeenCalledTimes(4);
    expect(applyPoint.mock.calls.map(([p]) => p.rallyDetails?.courtZone)).toEqual([undefined, undefined, undefined, undefined]);

    createServeFaultDirectActions(deps).recordDirectServeError('out', 'first', staleZone);
    expect(setFirstServeError).toHaveBeenCalledWith(expect.objectContaining({ courtZone: staleZone }));
    expect(applyPoint.mock.calls.every(([p]) => p.firstFaultDetail?.courtZone === staleZone)).toBe(true);
  });
});
