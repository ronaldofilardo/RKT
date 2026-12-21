/** @jest-environment jsdom */

jest.mock("@/lib/logger", () => ({
  logger: { warn: jest.fn(), error: jest.fn(), log: jest.fn() },
}));

import { handleOfflinePointResponse } from "@/hooks/offline-sync-response.logic";
import { STORE_NAME } from "@/hooks/offline-sync-store.data";
import type { QueuedAction } from "@/schemas/contracts";

function makeDb() {
  return {
    put: jest.fn().mockResolvedValue(undefined),
    delete: jest.fn().mockResolvedValue(undefined),
  } as unknown as Parameters<typeof handleOfflinePointResponse>[0]["db"];
}

function makeAction(sequenceNumber?: number): QueuedAction {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    matchId: "match-1",
    type: "POINT",
    payload: {
      winnerId: "p1",
      type: "ACE",
      serverId: "p1",
      sequenceNumber,
      clientEventId: "evt-1",
    },
    timestamp: 1000,
    retries: 0,
    status: "SYNCING",
  };
}

describe("handleOfflinePointResponse", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  it("pausa ação em 401 e dispara evento offline-sync-auth-required", async () => {
    const db = makeDb();
    const action = makeAction(2);
    const dispatchSpy = jest.spyOn(window, "dispatchEvent");
    const response = { status: 401 } as Response;

    const outcome = await handleOfflinePointResponse({
      db, action, response, sequences: new Map(),
    });

    expect(outcome).toBe("auth_paused");
    expect(db.put).toHaveBeenCalledWith(STORE_NAME, { ...action, status: "PENDING" });
    expect(dispatchSpy).toHaveBeenCalled();
    dispatchSpy.mockRestore();
  });

  it.each([400, 403, 404, 422])("descarta ação em erro determinístico HTTP %s", async (status) => {
    const db = makeDb();
    const action = makeAction(2);
    const response = { status } as Response;

    const outcome = await handleOfflinePointResponse({
      db, action, response, sequences: new Map(),
    });

    expect(outcome).toBe("discarded");
    expect(db.delete).toHaveBeenCalledWith(STORE_NAME, action.id);
  });

  it("descarta ponto suplantado em 409 quando expectedSequence > sequenceNumber", async () => {
    const db = makeDb();
    const action = makeAction(3);
    const sequences = new Map<string, number>();
    const response = {
      status: 409,
      json: jest.fn().mockResolvedValue({ error: "SEQUENCE_CONFLICT", expectedSequence: 5 }),
    } as unknown as Response;

    const outcome = await handleOfflinePointResponse({ db, action, response, sequences });

    expect(outcome).toBe("discarded");
    expect(db.delete).toHaveBeenCalledWith(STORE_NAME, action.id);
    expect(sequences.get("match-1")).toBe(4);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("faz retry de ação legada sem sequenceNumber em 409 SEQUENCE_CONFLICT sem reler body", async () => {
    const db = makeDb();
    const action = makeAction(undefined);
    const sequences = new Map<string, number>();
    const jsonSpy = jest.fn().mockResolvedValue({ error: "SEQUENCE_CONFLICT", expectedSequence: 5 });
    const response = { status: 409, json: jsonSpy } as unknown as Response;
    (global.fetch as jest.Mock).mockResolvedValueOnce({ ok: true });

    const outcome = await handleOfflinePointResponse({ db, action, response, sequences });

    expect(outcome).toBe("synced");
    expect(jsonSpy).toHaveBeenCalledTimes(1);
    expect(db.delete).toHaveBeenCalledWith(STORE_NAME, action.id);
    expect(sequences.get("match-1")).toBe(5);
  });

  it("marca PENDING/FAILED em erro 500 ou status indefinido", async () => {
    const db = makeDb();
    const action = makeAction(2);
    const outcome500 = await handleOfflinePointResponse({
      db, action, response: { status: 500 } as Response, sequences: new Map(),
    });
    const outcomeUndef = await handleOfflinePointResponse({
      db, action, response: {} as Response, sequences: new Map(),
    });

    expect(outcome500).toBe("failed");
    expect(outcomeUndef).toBe("failed");
    expect(db.put).toHaveBeenCalledTimes(2);
  });
});
