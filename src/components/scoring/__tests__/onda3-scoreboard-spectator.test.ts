/**
 * @jest-environment jsdom
 */
import { renderHook } from '@testing-library/react';
import { getColumnTitles } from '../scoreboard-card-logic';
import { useScoreboardCardData } from '../use-scoreboard-card-data';
import type { ScoreboardScoreState } from '../scoreboard-card.types';
import { getSinglePointDisplay } from '@/components/dashboard/match-card-display.logic';
import { countWonSetsForSpectator } from '@/app/matches/acompanhar/[matchId]/spectator-scoreboard.logic';
import { summarizeScore } from '@/components/spectate/floating-spectator-summary.logic';

describe('Onda 3 - Scoreboard, card, espectador e floating pill', () => {
  test('getColumnTitles distingue BEST_OF_5 (Set 5) e BEST_OF_5_MATCH_TB (TB)', () => {
    expect(getColumnTitles('BEST_OF_5', 5, 5)).toEqual(['Set 1', 'Set 2', 'Set 3', 'Set 4', 'Set 5']);
    expect(getColumnTitles('BEST_OF_5_MATCH_TB', 5, 5)).toEqual(['Set 1', 'Set 2', 'Set 3', 'Set 4', 'TB']);
  });

  test('useScoreboardCardData preserva isFinished e winner do scoreState envelopado', () => {
    const enveloped = {
      state: {
        sets: [
          { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
          { player1: 6, player2: 3, isTiebreak: false, tiebreakScore: null },
        ],
        currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
        setsWon: { player1: 2, player2: 0 },
        server: 'player1',
        isFinished: true,
        winner: 'player1',
      },
      history: [],
    } as unknown as ScoreboardScoreState;
    const { result } = renderHook(() => useScoreboardCardData({ scoreState: enveloped, format: 'BEST_OF_3', player1Id: 'p1', player2Id: 'p2' }));
    expect(result.current.isFinished).toBe(true);
    expect(result.current.winner).toBe('player1');
  });

  test.each([
    ['0', '0'],
    ['15', '15'],
    ['30', '30'],
    ['40', '40'],
    ['AD', 'AD'],
  ])('getSinglePointDisplay renderiza %s corretamente', (pts, expected) => {
    expect(getSinglePointDisplay({ player1: pts, player2: '0', advantage: null }, 'player1')).toBe(expected);
  });

  test('countWonSetsForSpectator ignora set em andamento (2-3) em partida em curso', () => {
    const won = countWonSetsForSpectator(
      [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 2, player2: 3, isTiebreak: false, tiebreakScore: null },
      ],
      'BEST_OF_3',
    );
    expect(won).toEqual({ player1: 1, player2: 0 });
  });

  test('summarizeScore formata Match Tiebreak 0-0 com tiebreakScore como 10-7', () => {
    const label = summarizeScore(
      {
        sets: [
          { player1: 6, player2: 4, tiebreak: null },
          { player1: 4, player2: 6, tiebreak: null },
          { player1: 0, player2: 0, tiebreak: { player1: 10, player2: 7 } },
        ],
        currentGame: { player1: '0', player2: '0' },
        serverSide: 'side1',
      },
      true,
    );
    expect(label).toBe('6-4 4-6 10-7');
  });
});
