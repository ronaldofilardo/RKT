import { validateMatchTiebreakComplete } from '../use-session-manager.logic';
import { partial, set, withTiebreak } from './useSessionManagerTestKit';

describe('validateMatchTiebreakComplete', () => {
  it('returns valid=true for formats without match tiebreak', () => {
    expect(validateMatchTiebreakComplete([], 'BEST_OF_3').valid).toBe(true);
    expect(validateMatchTiebreakComplete([], 'PRO_SET_8').valid).toBe(true);
  });

  it('returns valid=true when set array has not reached match tiebreak index', () => {
    const result = validateMatchTiebreakComplete(
      [set(6, 4), set(3, 6)],
      'BEST_OF_3_MATCH_TB',
    );
    expect(result.valid).toBe(true);
  });

  it('returns valid=true for MATCH_TB_10 when score meets 10-point margin requirement', () => {
    const result = validateMatchTiebreakComplete([set(10, 8)], 'MATCH_TB_10');
    expect(result.valid).toBe(true);
  });

  it('returns valid=false for MATCH_TB_10 with incomplete score', () => {
    const result = validateMatchTiebreakComplete([set(5, 3)], 'MATCH_TB_10');
    expect(result.valid).toBe(false);
  });

  it('returns valid=false for 10-9 score (insufficient margin)', () => {
    const result = validateMatchTiebreakComplete([set(10, 9)], 'MATCH_TB_10');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('MATCH_TIEBREAK_INCOMPLETE');
  });

  it('returns valid=true for partial set (in progress)', () => {
    const result = validateMatchTiebreakComplete([partial(8, 7)], 'MATCH_TB_10');
    expect(result.valid).toBe(true);
  });

  it('validates tiebreakScore when present', () => {
    const result = validateMatchTiebreakComplete(
      [withTiebreak(0, 0, 10, 8)],
      'MATCH_TB_10',
    );
    expect(result.valid).toBe(true);
  });

  it('returns valid=false when tiebreakScore has insufficient margin', () => {
    const result = validateMatchTiebreakComplete(
      [withTiebreak(0, 0, 10, 9)],
      'MATCH_TB_10',
    );
    expect(result.valid).toBe(false);
  });

  it('returns valid=true when decider set not yet reached in BEST_OF_5', () => {
    const result = validateMatchTiebreakComplete(
      [set(6, 4), set(3, 6), set(6, 4), set(4, 6)],
      'BEST_OF_5',
    );
    expect(result.valid).toBe(true);
  });

  it('returns valid=true when BEST_OF_5 5th set score is 12-10', () => {
    const sets = [set(6, 4), set(4, 6), set(6, 4), set(4, 6), set(12, 10)];
    const result = validateMatchTiebreakComplete(sets, 'BEST_OF_5');
    expect(result.valid).toBe(true);
  });

  it('returns valid=true when best-of-3 with match TB not at 1-1 yet', () => {
    const result = validateMatchTiebreakComplete([set(6, 4)], 'BEST_OF_3_MATCH_TB');
    expect(result.valid).toBe(true);
  });
});
