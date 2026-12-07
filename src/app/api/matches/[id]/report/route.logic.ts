import { getGameScoreLabel } from '@/core/scoring/scoring-logic';
import type { TimelinePoint } from '@/core/scoring/types';

type SnapshotRecord = Record<string, unknown>;
type SnapshotSet = {
  player1?: number;
  player2?: number;
  isTiebreak?: boolean;
  tiebreakScore?: { player1: number; player2: number };
};

function isRecord(value: unknown): value is SnapshotRecord { return typeof value === 'object' && value !== null; }
function asSet(value: unknown): SnapshotSet | undefined {
  if (!isRecord(value)) return undefined;
  const tb = isRecord(value.tiebreakScore) && typeof value.tiebreakScore.player1 === 'number' && typeof value.tiebreakScore.player2 === 'number'
    ? { player1: value.tiebreakScore.player1, player2: value.tiebreakScore.player2 }
    : undefined;
  return {
    player1: typeof value.player1 === 'number' ? value.player1 : 0,
    player2: typeof value.player2 === 'number' ? value.player2 : 0,
    isTiebreak: value.isTiebreak === true,
    tiebreakScore: tb,
  };
}

function getSnapshotState(raw: unknown): SnapshotRecord {
  if (!isRecord(raw)) return {};
  return isRecord(raw.state) ? raw.state : raw;
}

function getSnapshotSet(parsed: SnapshotRecord): { setNumber: number; currentSet?: SnapshotSet } {
  const sets = Array.isArray(parsed.sets) ? parsed.sets : [];
  return { setNumber: sets.length > 0 ? sets.length : 1, currentSet: asSet(sets[sets.length - 1]) };
}

function getSnapshotPoints(parsed: SnapshotRecord, currentSet?: SnapshotSet): string {
  if (currentSet?.isTiebreak && currentSet.tiebreakScore) {
    return getGameScoreLabel(currentSet.tiebreakScore.player1, currentSet.tiebreakScore.player2, false, null, true);
  }
  const game = isRecord(parsed.currentGame) ? parsed.currentGame : {};
  return getGameScoreLabel(
    typeof game.player1 === 'number' ? game.player1 : 0,
    typeof game.player2 === 'number' ? game.player2 : 0,
    game.isDeuce === true,
    typeof game.advantage === 'string' ? game.advantage : null,
    currentSet?.isTiebreak,
  );
}

export function describeScoreSnapshotForDisplay(raw: unknown): string {
  try {
    const parsed = getSnapshotState(raw);
    const { setNumber, currentSet } = getSnapshotSet(parsed);
    const games = `${currentSet?.player1 ?? 0}x${currentSet?.player2 ?? 0}`;
    return `Set ${setNumber} · Game ${games} · ${getSnapshotPoints(parsed, currentSet)}`;
  } catch {
    return '–';
  }
}

export function describeTimelinePoint(p: TimelinePoint): string {
  const games = `${p.gamesScore.player1}x${p.gamesScore.player2}`;
  const points = getGameScoreLabel(
    p.gameScore.player1,
    p.gameScore.player2,
    p.gameIsDeuce ?? false,
    p.gameAdvantage ?? null,
    p.isTiebreak,
  );
  return `Set ${p.setNumber} · Game ${games} · ${points}`;
}
