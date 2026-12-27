import { validateTransitionState } from '../matchValidator';
import { baseMatchData, createScoreState } from './matchValidatorTiebreakTestKit';

describe('validateTransitionState - Tie-Break Regular com tiebreakScore', () => {
  it('deve permitir edição quando setsWon é igual', () => {
    const oldState = createScoreState({
      sets: [
        {
          player1: 7,
          player2: 6,
          isTiebreak: true,
          tiebreakScore: { player1: 7, player2: 4 },
        },
      ],
      setsWon: { player1: 1, player2: 0 },
      winner: 'player1' as const,
    });
    const newState = {
      ...oldState,
      sets: [
        {
          player1: 7,
          player2: 6,
          isTiebreak: true,
          tiebreakScore: { player1: 7, player2: 4 },
        },
      ],
      setsWon: { player1: 1, player2: 0 },
    };

    const result = validateTransitionState(
      { ...baseMatchData, scoreState: oldState, format: 'BEST_OF_3' as const },
      'FINISHED',
      newState,
      { allowScoreEdit: true }
    );

    expect(result.valid).toBe(true);
  });

  it('deve bloquear quando setsWon regredir em tiebreak regular', () => {
    const oldState = createScoreState({
      sets: [
        {
          player1: 7,
          player2: 6,
          isTiebreak: true,
          tiebreakScore: { player1: 7, player2: 4 },
        },
      ],
      setsWon: { player1: 1, player2: 0 },
      winner: 'player1' as const,
    });
    const newState = {
      ...oldState,
      sets: [
        {
          player1: 6,
          player2: 7,
          isTiebreak: true,
          tiebreakScore: { player1: 4, player2: 7 },
        },
      ],
      setsWon: { player1: 0, player2: 1 },
    };

    const result = validateTransitionState(
      { ...baseMatchData, scoreState: oldState, format: 'BEST_OF_3' as const },
      'FINISHED',
      newState,
      { allowScoreEdit: true }
    );

    expect(result.valid).toBe(false);
    expect(result.error).toContain('SCORE_REGRESSION');
  });
});
