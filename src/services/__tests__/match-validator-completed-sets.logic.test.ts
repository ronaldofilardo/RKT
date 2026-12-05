import { validateCompletedSetsImmutable } from "../match-validator-completed-sets.logic";
import { validateFinishMatch, validateTransitionState } from "../matchValidator";

describe("validateCompletedSetsImmutable", () => {
  const oldState = {
    sets: [
      { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
      { player1: 3, player2: 2, isTiebreak: false, tiebreakScore: null },
    ],
    setsWon: { player1: 1, player2: 0 },
  };

  it("permite edição apenas no set em andamento mantendo set encerrado intacto", () => {
    const newState = {
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 4, player2: 2, isTiebreak: false, tiebreakScore: null },
      ],
      setsWon: { player1: 1, player2: 0 },
    };
    expect(validateCompletedSetsImmutable(oldState, newState)).toBeNull();
  });

  it("bloqueia alteração de games em set já encerrado", () => {
    const mutated = {
      sets: [
        { player1: 6, player2: 3, isTiebreak: false, tiebreakScore: null },
        { player1: 3, player2: 2, isTiebreak: false, tiebreakScore: null },
      ],
      setsWon: { player1: 1, player2: 0 },
    };
    const res = validateCompletedSetsImmutable(oldState, mutated);
    expect(res?.valid).toBe(false);
    expect(res?.error).toContain("COMPLETED_SET_IMMUTABLE");
  });

  it("bloqueia alteração de tiebreak em set encerrado", () => {
    const oldTb = {
      sets: [{ player1: 7, player2: 6, isTiebreak: false, tiebreakScore: { player1: 7, player2: 5 } }],
      setsWon: { player1: 1, player2: 0 },
    };
    const mutatedTb = {
      sets: [{ player1: 7, player2: 6, isTiebreak: false, tiebreakScore: { player1: 7, player2: 4 } }],
      setsWon: { player1: 1, player2: 0 },
    };
    expect(validateCompletedSetsImmutable(oldTb, mutatedTb)?.valid).toBe(false);
  });

  it("bloqueia edição de set encerrado no validateFinishMatch", () => {
    const match = {
      format: "BEST_OF_3" as const,
      state: "IN_PROGRESS" as const,
      player1Id: "p1",
      player2Id: "p2",
      initialServerId: "p1",
      scoreState: oldState,
    };
    const mutatedFinish = {
      sets: [
        { player1: 6, player2: 2, isTiebreak: false, tiebreakScore: null },
        { player1: 6, player2: 1, isTiebreak: false, tiebreakScore: null },
      ],
      setsWon: { player1: 2, player2: 0 },
      isFinished: true,
      winner: "player1",
    };
    const res = validateFinishMatch(match, mutatedFinish);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("COMPLETED_SET_IMMUTABLE");
  });

  it("mantém isUndo permitido em validateTransitionState", () => {
    const match = {
      format: "BEST_OF_3" as const,
      state: "IN_PROGRESS" as const,
      player1Id: "p1",
      player2Id: "p2",
      initialServerId: "p1",
      scoreState: oldState,
    };
    const undoState = {
      sets: [{ player1: 5, player2: 4, isTiebreak: false, tiebreakScore: null }],
      setsWon: { player1: 0, player2: 0 },
    };
    expect(validateTransitionState(match, "IN_PROGRESS", undoState, { isUndo: true }).valid).toBe(true);
  });
});
