import type { TimelinePoint } from '@/core/scoring/types';
import { getGameEndInfo } from '@/components/scoring/timeline-game-end';
import {
  isAcePoint,
  isDoubleFaultPoint,
  isForcedErrorPoint,
  isRallyWinnerPoint,
  isUnforcedErrorPoint,
} from '@/core/scoring/game-error-classify.logic';

export type RibbonItem =
  | { kind: 'set-marker'; key: string; setNumber: number; label: string; isInitial: boolean }
  | { kind: 'point'; key: string; point: TimelinePoint; badgeChar: string }
  | { kind: 'game-divider'; key: string; isTiebreakEntry: boolean; isBreak: boolean };

/** Resolve the compact badge symbol rendered inside a point bead. */
export function resolveBeadLabel(point: TimelinePoint): string {
  if (isAcePoint(point)) return 'A';
  if (isRallyWinnerPoint(point)) return 'W';
  if (isDoubleFaultPoint(point) || point.type === 'FAULT_SECOND') return 'DF';
  if (isForcedErrorPoint(point)) return 'EF';
  if (isUnforcedErrorPoint(point)) return 'ENF';
  return '•';
}

function formatSetLabel(point: TimelinePoint): string {
  const isMatchTiebreak = Boolean(
    point.isTiebreak && point.gamesScore?.player1 === 0 && point.gamesScore?.player2 === 0,
  );
  return isMatchTiebreak ? 'MTB' : `S${point.setNumber}`;
}

function resolveTransitionItem(
  cur: TimelinePoint,
  next: TimelinePoint,
  idx: number,
): RibbonItem | null {
  if (next.setNumber !== cur.setNumber) {
    return {
      kind: 'set-marker',
      key: `set-${next.setNumber}-${idx}`,
      setNumber: next.setNumber,
      label: formatSetLabel(next),
      isInitial: false,
    };
  }
  if (!cur.gamesScore || !next.gamesScore) return null;
  const gameEnd = getGameEndInfo(cur, next, false);
  if (!gameEnd?.isGameEnd) return null;
  return {
    kind: 'game-divider',
    key: `game-${cur.setNumber}-${idx}`,
    isTiebreakEntry: gameEnd.isTiebreakEntry,
    isBreak: gameEnd.isBreak,
  };
}

/** Build chronological ribbon entries with set and game boundary markers. */
export function buildRibbonItems(points: TimelinePoint[]): RibbonItem[] {
  if (points.length === 0) return [];

  const entries: RibbonItem[] = [
    {
      kind: 'set-marker',
      key: `set-start-${points[0].setNumber}`,
      setNumber: points[0].setNumber,
      label: formatSetLabel(points[0]),
      isInitial: true,
    },
  ];

  for (let idx = 0; idx < points.length; idx += 1) {
    const cur = points[idx];
    entries.push({
      kind: 'point',
      key: `pt-${cur.pointNumber ?? idx}`,
      point: cur,
      badgeChar: resolveBeadLabel(cur),
    });
    const next = points[idx + 1];
    if (!next) continue;
    const transition = resolveTransitionItem(cur, next, idx);
    if (transition) entries.push(transition);
  }

  return entries;
}
