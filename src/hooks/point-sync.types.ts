import type { ScoringState } from "@/core/scoring/types";

export interface ServerResponse {
  scoreState?: ScoringState;
  version?: number;
  pointLogId?: string;
  sequenceNumber?: number;
}

export interface PointSyncResult {
  success: boolean;
  needsResync?: boolean;
  needsLogin?: boolean;
  sequenceConflict?: boolean;
  isDeterministicError?: boolean;
  /** Quando true (timeout/abort ou erro de rede), enfileira offline sem retry imediato. */
  skipImmediateRetry?: boolean;
  /**
   * S4b fix: sinaliza que o servidor rejeitou o ponto com MATCH_ALREADY_FINISHED (422).
   * O cliente deve buscar o estado final e exibir o banner de encerramento,
   * sem enfileirar o ponto offline nem tentar novamente.
   */
  needsMatchFinish?: boolean;
  serverResponse?: ServerResponse;
}

export interface VersionConflictBody {
  error: string;
  expectedSequence?: number;
}

export interface ErrorResponseBody {
  error?: string;
  message?: string;
}

export interface PointSyncConfig {
  matchId: string;
  match: { id: string } | null;
  tokenRef: React.MutableRefObject<string | null>;
  pointSequenceRef: React.MutableRefObject<number>;
  setError: (msg: string | null) => void;
}
