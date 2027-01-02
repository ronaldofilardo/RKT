/** @jest-environment jsdom */
import { render, screen } from '@testing-library/react';
import { ScoreboardCard, mockPlayer1, mockPlayer2 } from './ScoreboardCardTestKit';

describe('ScoreboardCard — formatos e indicador de sacador', () => {
  it('formato MATCH_TB_10 exibe apenas a coluna TB', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={{ sets: [], isFinished: false }} format="MATCH_TB_10" />);
    expect(screen.getByText('TB')).toBeInTheDocument();
    expect(screen.queryByText('Set 1')).toBeNull();
  });

  it('formato BEST_OF_3_MATCH_TB exibe Set 1, Set 2 e TB', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={{ sets: [], isFinished: false }} format="BEST_OF_3_MATCH_TB" />);
    expect(screen.getByText('Set 1')).toBeInTheDocument();
    expect(screen.getByText('Set 2')).toBeInTheDocument();
    expect(screen.getByText('TB')).toBeInTheDocument();
  });

  it('formato BEST_OF_5 exibe 5 sets', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={{ sets: [], isFinished: false }} format="BEST_OF_5" />);
    expect(screen.getByText('Set 1')).toBeInTheDocument();
    expect(screen.getByText('Set 5')).toBeInTheDocument();
  });

  it('formato SHORT_SET_2V2_NO_AD projeta 2 a 2 para ambos os atletas nos dois sets', () => {
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={{ sets: [], isFinished: false }} format="SHORT_SET_2V2_NO_AD" />);
    expect(screen.getByText('Set 1')).toBeInTheDocument();
    expect(screen.getByText('Set 2')).toBeInTheDocument();
    expect(screen.getByText('TB')).toBeInTheDocument();
    expect(screen.getAllByText('2').length).toBeGreaterThanOrEqual(4);
  });

  it.each([
    ['player1', 'player1'],
    ['player2', 'player2'],
    ['id de player2', '2'],
  ])('exibe ícone SVG de bolinha de tênis quando server=%s', (_label, server) => {
    const state = { sets: [{ player1: 0, player2: 0, isTiebreak: false, tiebreakScore: null }], server: server as never, isFinished: false, winner: null };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} />);
    expect(screen.getByLabelText('Sacador').querySelector('svg')).toBeInTheDocument();
  });

  it('NÃO exibe a bolinha de tênis quando a partida está finalizada', () => {
    const state = { sets: [{ player1: 6, player2: 3, isTiebreak: false, tiebreakScore: null }], server: 'player1' as const, isFinished: true, winner: 'player1' as const };
    render(<ScoreboardCard player1={mockPlayer1} player2={mockPlayer2} scoreState={state} />);
    expect(screen.queryByLabelText('Sacador')).toBeNull();
    expect(screen.getByText('✓')).toBeInTheDocument();
  });
});
