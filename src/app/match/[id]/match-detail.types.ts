/** Contrato do payload de GET /api/matches/[id] consumido pela página de detalhe. */
export interface MatchDetail {
  id: string;
  state: string;
  format: string;
  matchType?: string;
  courtType?: string | null;
  nickname?: string | null;
  tournamentName?: string | null;
  category?: string | null;
  round?: string | null;
  clubName?: string | null;
  details?: string | null;
  scheduledAt?: string | null;
  createdAt?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  isTemplate?: boolean;
  player1: { name: string };
  player2: { name: string };
  player1Partner?: { name: string } | null;
  player2Partner?: { name: string } | null;
}
