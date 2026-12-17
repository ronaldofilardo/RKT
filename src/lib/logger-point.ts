import { devLog } from "./logger-dev-env";

const isDevEnv = () => process.env.NODE_ENV === "development";

export const pointLogger = {
  request: (payload: unknown) => {
    if (isDevEnv()) {
      console.log("[POINT REQUEST] Payload:", JSON.stringify(payload));
    }
  },
  received: (body: unknown) => {
    if (!isDevEnv()) return;
    const b = (body ?? {}) as Record<string, unknown>;
    devLog(`[POINT] received seq=${b.sequenceNumber ?? "?"} type=${b.type ?? "?"}`);
  },
  engineCreated: () => devLog("[POINT] Creating engine from match state"),
  normalizedTiebreak: () => devLog("[POINT] Normalizing malformed match tiebreak state"),
  applying: (data: unknown) => {
    if (!isDevEnv()) return;
    const d = (data ?? {}) as Record<string, unknown>;
    devLog(`[POINT] applying seq=${d.sequenceNumber ?? "?"} type=${d.type ?? "?"}`);
  },
  updatingMatch: (info: { version: number; isFinished: boolean }) =>
    devLog("[POINT] Updating match:", info),
  creatingPointLog: (info: { winnerId: string; type: string; rallyLength?: number }) =>
    devLog("[POINT] Creating point log:", info),
  transactionCompleted: () => devLog("[POINT] Transaction completed successfully"),
  newStateSets: (sets: unknown) => {
    if (!isDevEnv()) return;
    devLog("[POINT] New state sets:", JSON.stringify(sets));
  },
  matchNotFound: (id: string) => console.error("[POINT] Match not found:", id),
  matchNotInProgress: (state: string) => console.error("[POINT] Match not in progress:", state),
  noInitialServer: () => console.error("[POINT] No initial server set"),
  matchAlreadyFinished: (winner?: string) => console.error("[POINT] Match already finished, winner:", winner ?? "unknown"),
  sequenceConflict: (info: { expected: number; received: number }) =>
    console.error("[POINT] Sequence conflict:", info),
  parseError: (e: unknown) => console.error("[POINT] Failed to parse request body:", e),
  validationError: (info: unknown) =>
    console.error("[POINT VALIDATION ERROR]", JSON.stringify(info)),
  responseError: (status: number, body: unknown) =>
    console.error("[POINT RESPONSE ERROR]", status, JSON.stringify(body, null, 2)),
  responseErrorText: (status: number, text: string) =>
    console.error("[POINT RESPONSE ERROR]", status, text),
  requestTimeout: () => console.error("[syncPointToServer] Request timeout"),
  requestError: (err: unknown) => console.error("[syncPointToServer] Request error", err),
  parseResponseError: (err: unknown) => console.error("[syncPointToServer:parse-response]", err),
  api: {
    error: (err: unknown) => console.error("[MATCH POINT]", err),
  },
};
