import { ScoringEngine } from '../engine';
import { isSetCompleted } from '../set-completed.logic';
import { normalizeScoreState } from '../score-normalizer';

const P1 = 'p1';
const P2 = 'p2';

function makeEngine(format: 'BEST_OF_5' | 'BEST_OF_5_MATCH_TB') {
  return new ScoringEngine({
    format,
    player1Id: P1,
    player2Id: P2,
    initialServerId: P1,
  });
}

function playGames(engine: ScoringEngine, winner: typeof P1 | typeof P2, games: number) {
  Array.from({ length: games * 4 }).forEach(() => {
    engine.applyPoint({ winnerId: winner, type: 'WINNER', serverId: P1 });
  });
}

describe('BEST_OF_5 e BEST_OF_5_MATCH_TB — regressão Onda 1', () => {
  it('BEST_OF_5: 5º set em 1-0 e 6-4 permanece set normal após normalizeScoreState', () => {
    const engine = makeEngine('BEST_OF_5');
    playGames(engine, P1, 6);
    playGames(engine, P2, 6);
    playGames(engine, P1, 6);
    playGames(engine, P2, 6);
    playGames(engine, P1, 1);

    const normalized = normalizeScoreState(engine.getState(), 'BEST_OF_5');
    expect(normalized?.sets[4]).toMatchObject({ player1: 1, player2: 0, isTiebreak: false });
  });

  it('BEST_OF_5: 5º set em 6-6 exige 10 pontos (não fecha em 7-5)', () => {
    const inProgress = { player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 7, player2: 5 } };
    const completed = { player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 10, player2: 8 } };

    expect(isSetCompleted(inProgress, 'BEST_OF_5', 4, { player1: 2, player2: 2 })).toBe(false);
    expect(isSetCompleted(completed, 'BEST_OF_5', 4, { player1: 2, player2: 2 })).toBe(true);
  });

  it('BEST_OF_5_MATCH_TB: 3º set nasce normal e 5º set (2-2) nasce como Match Tiebreak', () => {
    const engine = makeEngine('BEST_OF_5_MATCH_TB');
    playGames(engine, P1, 6);
    playGames(engine, P2, 6);

    expect(engine.getState().sets[2]).toMatchObject({ player1: 0, player2: 0, isTiebreak: false });

    playGames(engine, P1, 6);
    playGames(engine, P2, 6);

    expect(engine.getState().sets[4]).toMatchObject({
      player1: 0,
      player2: 0,
      isTiebreak: true,
      tiebreakScore: { player1: 0, player2: 0 },
    });
  });

  it('BEST_OF_5_MATCH_TB: 5º set fecha em 10-8 como vitória da partida', () => {
    const engine = makeEngine('BEST_OF_5_MATCH_TB');
    playGames(engine, P1, 6);
    playGames(engine, P2, 6);
    playGames(engine, P1, 6);
    playGames(engine, P2, 6);

    Array.from({ length: 8 }).forEach(() => {
      engine.applyPoint({ winnerId: P1, type: 'WINNER', serverId: P1 });
      engine.applyPoint({ winnerId: P2, type: 'WINNER', serverId: P1 });
    });
    engine.applyPoint({ winnerId: P1, type: 'WINNER', serverId: P1 });
    engine.applyPoint({ winnerId: P1, type: 'WINNER', serverId: P1 });

    const finalState = engine.getState();
    expect(finalState.isFinished).toBe(true);
    expect(finalState.winner).toBe('player1');
  });
});
