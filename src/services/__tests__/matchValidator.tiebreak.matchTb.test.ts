import { validateTransitionState } from '../matchValidator';
import {
  baseMatchData,
  createMatchTbSets,
  createScoreState,
} from './matchValidatorTiebreakTestKit';

describe('validateTransitionState - Match Tie-Break com tiebreakScore', () => {
  it('deve permitir edição quando setsWon é igual (não há regressão)', () => {
    const oldState = createScoreState();
    const newState = {
      ...oldState,
      sets: createMatchTbSets(10, 8),
      setsWon: { player1: 1, player2: 2 },
    };

    const result = validateTransitionState(
      { ...baseMatchData, scoreState: oldState },
      'FINISHED',
      newState,
      { allowScoreEdit: true }
    );

    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it('deve bloquear quando setsWon player2 regredir (2 -> 1)', () => {
    const oldState = createScoreState();
    const newState = {
      ...oldState,
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        {
          player1: 0,
          player2: 0,
          isTiebreak: true,
          tiebreakScore: { player1: 10, player2: 8 },
        },
      ],
      setsWon: { player1: 1, player2: 1 },
    };

    const result = validateTransitionState(
      { ...baseMatchData, scoreState: oldState },
      'FINISHED',
      newState,
      { allowScoreEdit: true }
    );

    expect(result.valid).toBe(false);
    expect(result.error).toContain('SCORE_REGRESSION');
  });

  it('deve bloquear alteração de tiebreakScore em set já encerrado mesmo com setsWon igual', () => {
    const oldState = createScoreState();
    const newState = {
      ...oldState,
      sets: createMatchTbSets(10, 6),
      setsWon: { player1: 1, player2: 2 },
    };

    const result = validateTransitionState(
      { ...baseMatchData, scoreState: oldState },
      'FINISHED',
      newState,
      { allowScoreEdit: true }
    );

    expect(result.valid).toBe(false);
    expect(result.error).toContain('COMPLETED_SET_IMMUTABLE');
  });

  it('deve permitir correção de tiebreakScore em andamento (setsWon 1-1)', () => {
    const oldState = createScoreState({
      sets: createMatchTbSets(8, 6),
      setsWon: { player1: 1, player2: 1 },
      isFinished: false,
      winner: null,
    });
    const newState = {
      ...oldState,
      sets: createMatchTbSets(7, 5),
    };

    const result = validateTransitionState(
      { ...baseMatchData, scoreState: oldState },
      'IN_PROGRESS',
      newState,
      { allowScoreEdit: true }
    );

    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });
});
