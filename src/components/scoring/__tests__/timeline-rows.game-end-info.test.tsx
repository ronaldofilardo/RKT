/**
 * @jest-environment jsdom
 */
import { getGameEndInfo } from '../timeline.logic';
import { makeTimelinePoint } from './timelineRowsGameEndTestKit';

describe('getGameEndInfo (helper unit tests)', () => {
  it('retorna null quando o próximo ponto pertence ao mesmo game', () => {
    const current = makeTimelinePoint({ pointNumber: 1, gameScore: { player1: 0, player2: 0 } });
    const next = makeTimelinePoint({ pointNumber: 2, gameScore: { player1: 1, player2: 0 } });
    const result = getGameEndInfo(current, next, false);
    expect(result).toBeNull();
  });

  it('detecta fim de game quando gamesScore muda no próximo ponto', () => {
    const current = makeTimelinePoint({
      pointNumber: 4,
      server: 'player1',
      winner: 'PLAYER_1',
      gameScore: { player1: 3, player2: 0 },
      gamesScore: { player1: 0, player2: 0 },
    });
    const next = makeTimelinePoint({
      pointNumber: 5,
      server: 'player2',
      gameScore: { player1: 0, player2: 0 },
      gamesScore: { player1: 1, player2: 0 },
    });
    const result = getGameEndInfo(current, next, false);
    expect(result).not.toBeNull();
    expect(result?.isGameEnd).toBe(true);
    expect(result?.gameFinalScore).toEqual({ player1: 1, player2: 0 });
    expect(result?.winner).toBe('PLAYER_1');
    expect(result?.isBreak).toBe(false);
  });

  it('detecta quebra de serviço quando o receptor vence o game', () => {
    const current = makeTimelinePoint({
      pointNumber: 4,
      server: 'player1',
      winner: 'PLAYER_2',
      gameScore: { player1: 0, player2: 3 },
      gamesScore: { player1: 0, player2: 0 },
    });
    const next = makeTimelinePoint({
      pointNumber: 5,
      server: 'player2',
      gameScore: { player1: 0, player2: 0 },
      gamesScore: { player1: 0, player2: 1 },
    });
    const result = getGameEndInfo(current, next, false);
    expect(result).not.toBeNull();
    expect(result?.isBreak).toBe(true);
    expect(result?.winner).toBe('PLAYER_2');
    expect(result?.gameFinalScore).toEqual({ player1: 0, player2: 1 });
  });

  it('detecta fim de game no último ponto do set', () => {
    const current = makeTimelinePoint({
      pointNumber: 40,
      server: 'player1',
      winner: 'PLAYER_1',
      gameScore: { player1: 3, player2: 1 },
      gamesScore: { player1: 5, player2: 4 },
      isSetBall: true,
    });
    const result = getGameEndInfo(current, null, true);
    expect(result).not.toBeNull();
    expect(result?.isGameEnd).toBe(true);
    expect(result?.gameFinalScore).toEqual({ player1: 6, player2: 4 });
    expect(result?.winner).toBe('PLAYER_1');
    expect(result?.isTiebreakEntry).toBe(false);
  });

  it('na entrada do tiebreak mostra o placar real dos games (Set Pro 8: 9x9)', () => {
    const current = makeTimelinePoint({
      pointNumber: 9,
      server: 'player1',
      winner: 'PLAYER_2',
      gameScore: { player1: 2, player2: 3 },
      gamesScore: { player1: 9, player2: 8 },
    });
    const next = makeTimelinePoint({
      pointNumber: 10,
      isTiebreak: true,
      gameScore: { player1: 0, player2: 0 },
      gamesScore: { player1: 9, player2: 9 },
    });
    const result = getGameEndInfo(current, next, false);
    expect(result?.gameFinalScore).toEqual({ player1: 9, player2: 9 });
    expect(result?.winner).toBe('PLAYER_2');
    expect(result?.isBreak).toBe(true);
    expect(result?.isTiebreakEntry).toBe(true);
  });
});
