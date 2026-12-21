jest.mock("@/lib/logger", () => ({
  logger: { warn: jest.fn(), error: jest.fn(), log: jest.fn() },
}));

import { ScoringEngine } from "@/core/scoring/engine";
import { createPointProcessorService } from "@/hooks/useScoringHandlers.point-processor.service";

function makeEngine() {
  return {
    getState: jest.fn().mockReturnValue({ isFinished: false, sets: [] }),
    applyPoint: jest.fn(),
    getPointHistory: jest.fn().mockReturnValue([]),
    restorePointHistory: jest.fn(),
  };
}

const baseFlow = {
  winnerId: "p1",
  type: "ACE" as const,
  serverId: "p1",
  timestamp: 1000,
};

function createDeps(overrides: Partial<Record<string, unknown>> = {}) {
  const engine = makeEngine();
  const deps = {
    match: {
      id: "match-1",
      state: "IN_PROGRESS",
      format: "MATCH_TB_10",
      player1: { id: "p1", name: "Alice" },
      player2: { id: "p2", name: "Bob" },
      initialServerId: "p1",
    },
    isOnline: true,
    enqueue: jest.fn().mockResolvedValue({ id: "q1" }),
    engineRef: { current: engine },
    tokenRef: { current: "token" },
    modalParamsRef: { current: {} },
    pointSequenceRef: { current: 0 },
    matchVersionRef: { current: 1 },
    lastPointLogIdRef: { current: null },
    isProcessingRef: { current: false },
    serveErrorState: { firstServeError: null, serveStep: "none" },
    serverHelpers: { getServerId: () => "p1" },
    pointSync: {
      syncPointToServer: jest.fn(),
      queuePointForOffline: jest.fn().mockResolvedValue({ id: "q1" }),
    },
    closeAll: jest.fn(),
    setScoreState: jest.fn(),
    setPointsHistory: jest.fn(),
    setMatch: jest.fn(),
    setShowFinishedBanner: jest.fn(),
    setError: jest.fn(),
    fetchMatch: jest.fn().mockResolvedValue(undefined),
    ...overrides,
  };
  return deps as unknown as Parameters<typeof createPointProcessorService>[0];
}

describe("point-processor resilience (G1, H1, H1b, H6)", () => {
  let fromSerializedSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    fromSerializedSpy = jest
      .spyOn(ScoringEngine, "fromSerialized")
      .mockReturnValue({ restorePointHistory: jest.fn() } as unknown as ScoringEngine);
  });

  afterEach(() => {
    fromSerializedSpy.mockRestore();
  });

  it("G1: atualiza pointSequenceRef a partir de serverResponse.sequenceNumber", async () => {
    const deps = createDeps();
    (deps.pointSync.syncPointToServer as jest.Mock).mockResolvedValueOnce({
      success: true,
      serverResponse: { scoreState: { sets: [], isFinished: false }, version: 8, pointLogId: "log-7", sequenceNumber: 7 },
    });

    await createPointProcessorService(deps).applyPoint(baseFlow);

    expect(deps.pointSequenceRef.current).toBe(7);
  });

  it("H1: retry por sequenceConflict usa ++pointSequenceRef sem chamar fetchMatch antes", async () => {
    const deps = createDeps({ pointSequenceRef: { current: 2 } });
    (deps.pointSync.syncPointToServer as jest.Mock)
      .mockImplementationOnce(async () => {
        deps.pointSequenceRef.current = 4;
        return { success: false, needsResync: true, sequenceConflict: true };
      })
      .mockResolvedValueOnce({
        success: true,
        serverResponse: { scoreState: { sets: [], isFinished: false }, version: 6, sequenceNumber: 5 },
      });

    await createPointProcessorService(deps).applyPoint(baseFlow);

    expect(deps.fetchMatch).not.toHaveBeenCalled();
    expect((deps.pointSync.syncPointToServer as jest.Mock).mock.calls[1][1]).toBe(5);
    expect(deps.pointSequenceRef.current).toBe(5);
  });

  it("H1b: erro determinístico realinha com fetchMatch(true) sem enfileirar offline", async () => {
    const deps = createDeps();
    (deps.pointSync.syncPointToServer as jest.Mock).mockResolvedValueOnce({
      success: false,
      needsResync: false,
      isDeterministicError: true,
    });

    await createPointProcessorService(deps).applyPoint(baseFlow);

    expect(deps.fetchMatch).toHaveBeenCalledWith(true);
    expect(deps.pointSync.queuePointForOffline).not.toHaveBeenCalled();
  });

  it("H6: match.state não IN_PROGRESS exibe erro e resincroniza; FINISHED abre banner", async () => {
    const depsScheduled = createDeps();
    depsScheduled.match!.state = "SCHEDULED";
    await createPointProcessorService(depsScheduled).applyPoint(baseFlow);
    expect(depsScheduled.setError).toHaveBeenCalledWith("Sincronizando estado da partida — tente novamente.");
    expect(depsScheduled.fetchMatch).toHaveBeenCalledWith(true);

    const depsFinished = createDeps();
    depsFinished.match!.state = "FINISHED";
    await createPointProcessorService(depsFinished).applyPoint(baseFlow);
    expect(depsFinished.setShowFinishedBanner).toHaveBeenCalledWith(true);
  });
});
