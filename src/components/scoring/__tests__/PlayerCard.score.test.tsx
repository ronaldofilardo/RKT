/**
 * @jest-environment jsdom
 */
import { screen } from '@testing-library/react';
import { GAME_POINTS } from '@/core/scoring/point.logic';
import { baseState, renderPlayerCard } from './PlayerCardTestKit';

describe('PlayerCard — formatScore', () => {
  it('retorna 0 quando scoreState é null', () => {
    renderPlayerCard({ scoreState: null });
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('retorna GAME_POINTS[0] para player1 com 0 pontos', () => {
    renderPlayerCard({ side: 'player1' });
    expect(screen.getByText(GAME_POINTS[0])).toBeInTheDocument();
  });

  it('retorna GAME_POINTS[1] (15) para player1 com 1 ponto', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { ...baseState.currentGame, player1: 1 },
      },
    });
    expect(screen.getByText('15')).toBeInTheDocument();
  });

  it('retorna GAME_POINTS[2] (30) para player1 com 2 pontos', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { ...baseState.currentGame, player1: 2 },
      },
    });
    expect(screen.getByText('30')).toBeInTheDocument();
  });

  it('retorna GAME_POINTS[3] (40) para player1 com 3 pontos', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { ...baseState.currentGame, player1: 3 },
      },
    });
    expect(screen.getByText('40')).toBeInTheDocument();
  });

  it('retorna ADV quando player1 tem vantagem no deuce', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { player1: 0, player2: 0, isDeuce: true, advantage: 'player1' },
      },
    });
    expect(screen.getByText('ADV')).toBeInTheDocument();
  });

  it('retorna 40 quando player1 está em deuce sem vantagem', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { player1: 0, player2: 0, isDeuce: true, advantage: null },
      },
    });
    expect(screen.getByText('40')).toBeInTheDocument();
  });

  it('retorna 40 quando player1 está em deuce mas vantagem é do adversário', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { player1: 0, player2: 0, isDeuce: true, advantage: 'player2' },
      },
    });
    expect(screen.getByText('40')).toBeInTheDocument();
  });

  it('retorna pontos do tiebreak para player1', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        sets: [
          { player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 3 } },
        ],
        currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
      },
    });
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('retorna pontos do tiebreak para player2', () => {
    renderPlayerCard({
      side: 'player2',
      scoreState: {
        ...baseState,
        sets: [
          { player1: 6, player2: 6, isTiebreak: true, tiebreakScore: { player1: 5, player2: 3 } },
        ],
        currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
      },
    });
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
