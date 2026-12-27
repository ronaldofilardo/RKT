/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { ScoreboardCard, mockPlayer1, mockPlayer2, mockScoreState } from './ScoreboardCardTestKit';

describe('ScoreboardCard — renderização básica', () => {
  it('renders player names correctly', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={mockScoreState} />);
    expect(screen.getByText('P. One')).toBeInTheDocument();
    expect(screen.getByText('P. Two')).toBeInTheDocument();
  });

  it('exibe a procedência (Clube - UF) ao lado do nome quando informada (A0.12 Fase 7)', () => {
    render(<ScoreboardCard player1={{ id: '1', name: 'P. One', club: 'Pinheiros', state: 'SP' }} player2={mockPlayer2} scoreState={mockScoreState} />);
    expect(screen.getByText('(Pinheiros - SP)')).toBeInTheDocument();
  });

  it('não exibe procedência quando clube/UF não foram informados', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={mockScoreState} />);
    expect(screen.queryByText(/\([^)]+\)/)).not.toBeInTheDocument();
  });

  it('renders completed and current set scores correctly', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={mockScoreState} />);
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getAllByText('3')[0]).toBeInTheDocument();
    expect(screen.getAllByText('2')[0]).toBeInTheDocument();
  });

  it('marks current set with highlighted styling and set title', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={mockScoreState} format="BEST_OF_3" />);
    expect(screen.getByText('Set 1')).toBeInTheDocument();
    expect(screen.getByText('Set 2')).toHaveClass('text-telemetry-score-accent');
  });

  it('displays checkmark for match winner', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={{ ...mockScoreState, isFinished: true, winner: 'player1' }} />);
    expect(screen.getAllByText('✓')).toHaveLength(1);
  });

  it('applies suspended styling according to isSuspended', () => {
    const { unmount } = render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={mockScoreState} isSuspended />);
    expect(screen.getByText('P. One').closest('div')).toHaveClass('border-telemetry-alert');
    unmount();
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={mockScoreState} isSuspended={false} />);
    expect(screen.getByText('P. One').closest('div')).toHaveClass('border-telemetry-border/10', 'bg-telemetry-card');
  });

  it('renders with empty and null score state', () => {
    const { unmount } = render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={{ sets: [], setsWon: { player1: 0, player2: 0 } }} />);
    expect(screen.getByText('P. One')).toBeInTheDocument();
    unmount();
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={null as never} />);
    expect(screen.getByText('P. Two')).toBeInTheDocument();
  });
});
