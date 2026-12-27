import { normalizeMatchTiebreakState } from '../use-session-manager.logic';

describe('normalizeMatchTiebreakState', () => {
  it('returns null/undefined state as-is', () => {
    expect(normalizeMatchTiebreakState(null, 'MATCH_TB_10')).toBeNull();
    expect(normalizeMatchTiebreakState(undefined, 'MATCH_TB_10')).toBeUndefined();
  });

  it('returns state unchanged for non-match-tiebreak format', () => {
    const state = { sets: [{ player1: 6, player2: 4 }] };
    const result = normalizeMatchTiebreakState(state, 'BEST_OF_3');
    expect(result).toBe(state);
  });

  it('converts scores to tiebreak format for MATCH_TB_10', () => {
    const state = { sets: [{ player1: 5, player2: 3, isTiebreak: false }] };
    const result = normalizeMatchTiebreakState(state, 'MATCH_TB_10');
    expect(result.sets[0]).toEqual({
      player1: 0,
      player2: 0,
      isTiebreak: true,
      tiebreakScore: { player1: 5, player2: 3 },
    });
  });

  it('does not re-normalize an already tiebreak set', () => {
    const state = {
      sets: [{ player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 7, player2: 5 } }],
    };
    const result = normalizeMatchTiebreakState(state, 'MATCH_TB_10');
    expect(result.sets[0].tiebreakScore).toEqual({ player1: 7, player2: 5 });
  });

  it('does not normalize a set with 0-0 scores', () => {
    const state = { sets: [{ player1: 0, player2: 0, isTiebreak: false }] };
    const result = normalizeMatchTiebreakState(state, 'MATCH_TB_10');
    expect(result.sets[0].isTiebreak).toBe(false);
  });

  it('replaces sets array for MATCH_TB_10 (single set format)', () => {
    const state = { sets: [{ player1: 3, player2: 1 }, { player1: 4, player2: 2 }] };
    const result = normalizeMatchTiebreakState(state, 'MATCH_TB_10');
    expect(result.sets).toHaveLength(1);
    expect(result.sets[0].tiebreakScore).toEqual({ player1: 3, player2: 1 });
  });

  it('handles BEST_OF_3_MATCH_TB by modifying decisive 3rd set when 1-1', () => {
    const state = {
      sets: [
        { player1: 6, player2: 4 },
        { player1: 4, player2: 6 },
        { player1: 7, player2: 5, isTiebreak: false },
      ],
    };
    const result = normalizeMatchTiebreakState(state, 'BEST_OF_3_MATCH_TB');
    expect(result.sets[2].isTiebreak).toBe(true);
    expect(result.sets[2].tiebreakScore).toEqual({ player1: 7, player2: 5 });
  });

  it('handles BEST_OF_5_MATCH_TB by modifying decisive 5th set when 2-2', () => {
    const state = {
      sets: [
        { player1: 6, player2: 4 },
        { player1: 4, player2: 6 },
        { player1: 6, player2: 4 },
        { player1: 4, player2: 6 },
        { player1: 8, player2: 6, isTiebreak: false },
      ],
    };
    const result = normalizeMatchTiebreakState(state, 'BEST_OF_5_MATCH_TB');
    expect(result.sets[4].isTiebreak).toBe(true);
    expect(result.sets[4].tiebreakScore).toEqual({ player1: 8, player2: 6 });
  });

  it('handles SHORT_SET_2V2_NO_AD by modifying decisive 3rd set when 1-1', () => {
    const state = {
      sets: [
        { player1: 6, player2: 3 },
        { player1: 3, player2: 6 },
        { player1: 4, player2: 3, isTiebreak: false },
      ],
    };
    const result = normalizeMatchTiebreakState(state, 'SHORT_SET_2V2_NO_AD');
    expect(result.sets[2].isTiebreak).toBe(true);
  });

  it('handles BEST_OF_3_NO_AD by modifying decisive 3rd set when 1-1', () => {
    const state = {
      sets: [
        { player1: 6, player2: 4 },
        { player1: 4, player2: 6 },
        { player1: 5, player2: 4, isTiebreak: false },
      ],
    };
    const result = normalizeMatchTiebreakState(state, 'BEST_OF_3_NO_AD');
    expect(result.sets[2].isTiebreak).toBe(true);
  });

  it('does NOT convert Set 1 in BEST_OF_3_MATCH_TB or 5th set 1-0 in BEST_OF_5', () => {
    const bo3Set1 = { sets: [{ player1: 3, player2: 2, isTiebreak: false }] };
    const bo5Set5 = {
      sets: [
        { player1: 6, player2: 4 },
        { player1: 4, player2: 6 },
        { player1: 6, player2: 4 },
        { player1: 4, player2: 6 },
        { player1: 1, player2: 0, isTiebreak: false },
      ],
    };
    expect(normalizeMatchTiebreakState(bo3Set1, 'BEST_OF_3_MATCH_TB').sets[0].isTiebreak).toBe(false);
    expect(normalizeMatchTiebreakState(bo5Set5, 'BEST_OF_5').sets[4].isTiebreak).toBe(false);
  });
});
