import type { LiveMatchCounters, TacticalInsight } from '@/core/scoring/live-tactical-insights';
import type { ScoringPageState } from './useScoringPageState';
import type { ScoringPageDerived } from './useScoringPageDerived';

export interface ScoringPlayAreaProps {
  match: NonNullable<ScoringPageState["match"]>;
  effectiveScoreState: ScoringPageDerived["effectiveScoreState"];
  suspendedSession: ScoringPageState["suspendedSession"];
  liveCounters: LiveMatchCounters;
  tacticalInsights: TacticalInsight[];
  completedSetsCount: number;
  p1IsServing: boolean;
  p2IsServing: boolean;
  activeServerId?: string | null;
  activeReceiverId?: string | null;
  isSetPoint: boolean;
  isBreakPoint: boolean;
  isDecidingPoint?: boolean;
  isMatchPoint: boolean;
  isTiebreak: boolean;
  isSuperTiebreak: boolean;
  winner: string | null;
  pointsHistory: ScoringPageState["pointsHistory"];
  scoreState: ScoringPageState["scoreState"];
  isFinished: boolean;
  canUndo?: boolean;
  canChangeServer?: boolean;
  matchId: string;
  /** Ace/Out/Net (+ painel inline), renderizados sob o card do sacador. */
  serverControls?: React.ReactNode;
  /** Painel de detalhes aberto: libera altura recolhendo blocos secundários. */
  isServePanelOpen?: boolean;
  /** Barras das fases 1 e 2 da anotação, empilhadas acima dos cards. */
  annotationBars?: React.ReactNode;
  /** Fase 3: o clique no card escolhe o vencedor, então ele ganha destaque. */
  awaitingWinnerSelection?: boolean;
  onOpenSetSummary: () => void;
  onPoint: (side: "player1" | "player2") => void;
  onSwipeUndo: () => void;
  onUndoLastPoint?: () => void;
  onNavigateReport: () => void;
  onRegisterAndExit: () => Promise<void>;
  onChangeServer?: () => void;
  onSelectReceiverOverride?: (receiverId: string) => void;
}
