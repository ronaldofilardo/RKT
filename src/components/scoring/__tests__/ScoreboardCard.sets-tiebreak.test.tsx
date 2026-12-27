/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { ScoreboardCard, mockPlayer1, mockPlayer2 } from './ScoreboardCardTestKit';

describe('ScoreboardCard — tiebreaks, múltiplos sets e set atual', () => {
  it('renders tiebreak points in superscript format for in-progress regular tiebreak set (fix 2026-09-09)', () => {
    const state = {
      sets: [{ player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 3 } }],
      setsWon: { player1: 0, player2: 0 },
      isFinished: false,
      winner: null,
    };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} format="BEST_OF_3" />);
    expect(screen.getAllByText('6')).toHaveLength(2);
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('renders completed match tiebreak points (0-0 games) in player rows', () => {
    const state = {
      sets: [{ player1: 0, player2: 0, isTiebreak: true, tiebreakScore: { player1: 7, player2: 4 } }],
      setsWon: { player1: 1, player2: 0 },
      isFinished: false,
      winner: null,
    };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} format="BEST_OF_3" />);
    expect(screen.getAllByText('7')).toHaveLength(1);
    expect(screen.getAllByText('4')).toHaveLength(1);
  });

  it('renders multiple completed sets with numbered headers', () => {
    const state = {
      sets: [
        { player1: 6, player2: 3, isTiebreak: false, tiebreakScore: null },
        { player1: 4, player2: 6, isTiebreak: false, tiebreakScore: null },
        { player1: 2, player2: 1, isTiebreak: false, tiebreakScore: null },
      ],
      setsWon: { player1: 1, player2: 1 },
    };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} />);
    expect(screen.getByText('Set 1')).toBeInTheDocument();
    expect(screen.getByText('Set 2')).toBeInTheDocument();
    expect(screen.getByText('Set 3')).toHaveClass('text-telemetry-score-accent');
  });

  it('NÃO marca set finalizado como "atual" quando é o último do array (BEST_OF_3)', () => {
    const state = {
      sets: [{ player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null }],
      setsWon: { player1: 1, player2: 0 },
      isFinished: false,
      winner: null,
    };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} format="BEST_OF_3" />);
    expect(screen.getByText('Set 1')).not.toHaveClass('text-telemetry-score-accent');
    expect(screen.getByText('Set 2')).toHaveClass('text-telemetry-score-accent');
  });

  it('destaca a coluna do set em andamento (Set 2)', () => {
    const state = {
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 0, player2: 0, isTiebreak: false, tiebreakScore: null },
      ],
      setsWon: { player1: 1, player2: 0 },
      isFinished: false,
      winner: null,
    };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} format="BEST_OF_3" />);
    expect(screen.getByText('Set 2')).toHaveClass('text-telemetry-score-accent');
  });

  it('NÃO destaca nenhum set como "atual" quando partida finalizou', () => {
    const state = {
      sets: [
        { player1: 6, player2: 4, isTiebreak: false, tiebreakScore: null },
        { player1: 6, player2: 3, isTiebreak: false, tiebreakScore: null },
      ],
      setsWon: { player1: 2, player2: 0 },
      isFinished: true,
      winner: 'player1',
    };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} format="BEST_OF_3" />);
    expect(screen.getByText('Set 1')).not.toHaveClass('text-telemetry-volt');
    expect(screen.getByText('Set 2')).not.toHaveClass('text-telemetry-volt');
  });
});
