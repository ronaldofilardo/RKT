import { calculateSetsWon, isMatchTiebreakSet } from '../use-session-manager.logic';
import { partial, set, withTiebreak } from './useSessionManagerTestKit';

describe('calculateSetsWon', () => {
  it('counts regular games', () => {
    const sets = [set(6, 4), set(3, 6), set(6, 2)];
    expect(calculateSetsWon(sets, 'BEST_OF_3')).toEqual({ player1: 2, player2: 1 });
  });

  it('counts sets won via regular tiebreak (7+ with margin)', () => {
    const sets = [withTiebreak(6, 6, 7, 5)];
    expect(calculateSetsWon(sets, 'BEST_OF_3')).toEqual({ player1: 1, player2: 0 });
  });

  it('does not count tiebreak with no margin', () => {
    const sets = [withTiebreak(6, 6, 7, 6)];
    expect(calculateSetsWon(sets, 'BEST_OF_3')).toEqual({ player1: 0, player2: 0 });
  });

  it('counts sets won via match tiebreak (10+ with margin)', () => {
    const sets = [set(6, 4), set(4, 6), withTiebreak(0, 0, 10, 7)];
    expect(calculateSetsWon(sets, 'BEST_OF_3_MATCH_TB')).toEqual({ player1: 2, player2: 1 });
  });

  it('does not count partial sets', () => {
    const sets = [partial(6, 4), partial(3, 6)];
    expect(calculateSetsWon(sets, 'BEST_OF_3')).toEqual({ player1: 0, player2: 0 });
  });

  it('skips partial sets and counts completed ones', () => {
    const sets = [set(6, 4), partial(3, 5)];
    expect(calculateSetsWon(sets, 'BEST_OF_3')).toEqual({ player1: 1, player2: 0 });
  });

  it('returns 0-0 for empty array', () => {
    expect(calculateSetsWon([], 'BEST_OF_3')).toEqual({ player1: 0, player2: 0 });
  });

  it('handles all sets won by player2', () => {
    const sets = [set(3, 6), set(4, 6)];
    expect(calculateSetsWon(sets, 'BEST_OF_3')).toEqual({ player1: 0, player2: 2 });
  });

  it('counts match tiebreak correctly for player2', () => {
    const sets = [set(6, 4), set(4, 6), withTiebreak(0, 0, 8, 10)];
    expect(calculateSetsWon(sets, 'BEST_OF_3_MATCH_TB')).toEqual({ player1: 1, player2: 2 });
  });

  it('does not count match tiebreak with insufficient margin', () => {
    const sets = [withTiebreak(0, 0, 10, 9)];
    expect(calculateSetsWon(sets, 'MATCH_TB_10')).toEqual({ player1: 0, player2: 0 });
  });
});

describe('isMatchTiebreakSet', () => {
  it('returns true for set 1 in MATCH_TB_10 format', () => {
    expect(isMatchTiebreakSet(0, [], 'MATCH_TB_10')).toBe(true);
  });

  it('returns false for set 2+ in MATCH_TB_10 format', () => {
    expect(isMatchTiebreakSet(1, [set(10, 8)], 'MATCH_TB_10')).toBe(false);
  });

  it('returns false for non-match-tiebreak formats', () => {
    expect(isMatchTiebreakSet(2, [set(6, 4), set(4, 6)], 'BEST_OF_3')).toBe(false);
  });

  it('returns true for set 3 (index 2) in BEST_OF_3_MATCH_TB when 1-1', () => {
    const sets = [set(6, 4), set(4, 6)];
    expect(isMatchTiebreakSet(2, sets, 'BEST_OF_3_MATCH_TB')).toBe(true);
  });

  it('returns false for set 3 in BEST_OF_3_MATCH_TB when not 1-1', () => {
    const sets = [set(6, 4), set(6, 4)];
    expect(isMatchTiebreakSet(2, sets, 'BEST_OF_3_MATCH_TB')).toBe(false);
  });

  it('returns true for set 5 (index 4) in BEST_OF_5 when 2-2 and 6-6', () => {
    const sets = [set(6, 4), set(4, 6), set(6, 4), set(4, 6), set(6, 6)];
    expect(isMatchTiebreakSet(4, sets, 'BEST_OF_5')).toBe(true);
  });

  it('returns false for set 5 in BEST_OF_5 when 2-2 but no 6-6', () => {
    const sets = [set(6, 4), set(4, 6), set(6, 4), set(4, 6), set(5, 4)];
    expect(isMatchTiebreakSet(4, sets, 'BEST_OF_5')).toBe(false);
  });

  it('returns false for set 5 in BEST_OF_5 when not 2-2', () => {
    const sets = [set(6, 4), set(6, 4), set(6, 4), set(4, 6), set(6, 6)];
    expect(isMatchTiebreakSet(4, sets, 'BEST_OF_5')).toBe(false);
  });

  it('returns true for set 3 in SHORT_SET_2V2_NO_AD when 1-1', () => {
    const sets = [set(4, 2), set(2, 4)];
    expect(isMatchTiebreakSet(2, sets, 'SHORT_SET_2V2_NO_AD')).toBe(true);
  });

  it('returns true for set 3 in BEST_OF_3_NO_AD when 1-1', () => {
    const sets = [set(6, 4), set(4, 6)];
    expect(isMatchTiebreakSet(2, sets, 'BEST_OF_3_NO_AD')).toBe(true);
  });

  it('skips partial sets when counting won sets', () => {
    const sets = [partial(6, 4), partial(3, 5)];
    expect(isMatchTiebreakSet(2, sets, 'BEST_OF_3_MATCH_TB')).toBe(false);
  });

  it('handles undefined entries in setResults', () => {
    const sets = [set(6, 4), undefined as any];
    expect(isMatchTiebreakSet(2, sets, 'BEST_OF_3_MATCH_TB')).toBe(false);
  });

  it('handles CompletedSet (no isPartial property)', () => {
    const completedSets = [{ p1Games: 6, p2Games: 4 }, { p1Games: 4, p2Games: 6 }] as any[];
    expect(isMatchTiebreakSet(2, completedSets, 'BEST_OF_3_MATCH_TB')).toBe(true);
  });
});
