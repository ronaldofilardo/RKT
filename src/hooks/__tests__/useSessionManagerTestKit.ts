import type { SetEditData } from '@/core/scoring/edit-score-domain';

export function set(p1: number, p2: number, opts: Partial<SetEditData> = {}): SetEditData {
  return { p1Games: p1, p2Games: p2, isPartial: false, ...opts };
}

export function partial(p1: number, p2: number): SetEditData {
  return set(p1, p2, { isPartial: true });
}

export function withTiebreak(p1: number, p2: number, tb1: number, tb2: number): SetEditData {
  return set(p1, p2, { tiebreakScore: { player1: tb1, player2: tb2 } });
}
