import { resolveFinishedColors, resolveLiveServerColors } from './player-color-helpers.logic';

export interface PlayerColors {
  p1: string;
  p2: string;
  p1Border: string;
  p2Border: string;
}

export const MATCH_WINNER_TEXT = 'text-emerald-800 dark:text-telemetry-volt font-black';
export const NEUTRAL_TEXT = 'text-telemetry-text-primary';
export const WINNER_BORDER = 'border-l-telemetry-volt';
export const NEUTRAL_BORDER = 'border-l-white/10';

export const DEFAULT_PLAYER_COLORS: PlayerColors = {
  p1: NEUTRAL_TEXT,
  p2: NEUTRAL_TEXT,
  p1Border: NEUTRAL_BORDER,
  p2Border: NEUTRAL_BORDER,
};

export interface PlayerColorSource {
  state?: string | null;
  winnerId?: string | null;
  player1: { id: string };
  player2: { id: string };
  matchType?: string | null;
  player1Partner?: { id: string } | null;
  player2Partner?: { id: string } | null;
  scoreState?: unknown;
  initialServerId?: string | null;
  timelinePoints?: Array<{ server?: string | null; serverId?: string | null }>;
}

function extractServerAndSets(raw: unknown): { server: string | null; setsWon: { player1: number; player2: number } | null } {
  if (!raw) return { server: null, setsWon: null };
  let s: any = raw;
  if (typeof s === 'string') {
    try {
      const parsed = JSON.parse(s);
      s = parsed?.state ?? parsed;
    } catch {
      return { server: null, setsWon: null };
    }
  } else if (s?.state) {
    s = s.state;
  }
  return { server: s?.server ?? null, setsWon: s?.setsWon ?? null };
}

export function resolvePlayerColors(report: PlayerColorSource | null | undefined): PlayerColors {
  if (!report) return DEFAULT_PLAYER_COLORS;
  const { server: stateServer, setsWon } = extractServerAndSets(report.scoreState);
  if (report.state === 'FINISHED') return resolveFinishedColors(report, setsWon);
  return resolveLiveServerColors(report, stateServer);
}
