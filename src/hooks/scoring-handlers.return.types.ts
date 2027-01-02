import type { MutableRefObject } from "react";
import type { ScoringState, PointFlow, RallyDetailsWithAttribution, DoublesArrangement } from "@/core/scoring/types";

export interface ScoringHandlersReturn {
  persistState: (
    state: ScoringState,
    label: string
  ) => Promise<{ success: boolean; needsResync?: boolean }>;
  getServerId: () => string;
  getWinnerId: (isServer: boolean) => string;
  applyPoint: (flow: PointFlow) => Promise<void>;
  fetchMatch: (forceEngineReset?: boolean) => Promise<void>;
  confirmMatchSetup: (serverId: string, doublesSetup?: import('@/schemas/contracts').DoublesSetup) => Promise<void>;
  undoLastPoint: () => void;
  returnToPreviousScreen: (serveStep: 'none' | 'second') => void;
    openAceModal: () => void;
  recordAceDirectly: (
    courtZone?: import("@/core/scoring/rally.types").CourtZone,
    effect?: string,
    direction?: string,
    courtSide?: 'deuce' | 'ad',
  ) => void;

  openPointDetails: (side: "player1" | "player2") => void;
  confirmServerEffect: (
    effect?: string,
    direction?: string,
    courtZone?: import("@/core/scoring/rally.types").CourtZone,
    courtSide?: 'deuce' | 'ad',
  ) => void;
  confirmServeError: (
    effect?: string,
    direction?: string,
    courtZone?: import("@/core/scoring/rally.types").CourtZone,
    courtSide?: 'deuce' | 'ad',
  ) => void;
  recordDirectServeError: (
    errorType: "out" | "net",
    step: "first" | "second",
    courtZone?: import("@/core/scoring/rally.types").CourtZone,
    effect?: string,
    direction?: string,
    courtSide?: 'deuce' | 'ad',
  ) => void;
  cancelServeError: () => void;
  confirmPointDetails: (
    details: RallyDetailsWithAttribution,
    audio?: { blob: Blob; durationMs: number },
    courtZone?: import("@/core/scoring/rally.types").CourtZone
  ) => void;
  updateDoublesArrangement?: (
    arrangement: DoublesArrangement
  ) => Promise<void>;
  changeGameServer?: (serverId: string) => Promise<{ success: boolean }>;
  matchVersionRef?: MutableRefObject<number | null>;
  isProcessing: boolean;
}
