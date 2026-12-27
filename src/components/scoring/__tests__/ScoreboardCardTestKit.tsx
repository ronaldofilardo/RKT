import { ScoreboardCard } from '../ScoreboardCard';

export const mockPlayer1 = { id: '1', name: 'P. One' };
export const mockPlayer2 = { id: '2', name: 'P. Two' };

export const mockScoreState = {
  sets: [
    { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
    { player1: 3, player2: 2, isTiebreak: false, tiebreakScore: null },
  ],
  setsWon: { player1: 1, player2: 0 },
};

export { ScoreboardCard };
