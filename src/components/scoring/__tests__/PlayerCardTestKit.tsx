import React from 'react';
import { render } from '@testing-library/react';
import { PlayerCard } from '../PlayerCard';

export const basePlayer = { id: 'p1', name: 'Jogador A' };

export const baseState = {
  sets: [{ player1: 3, player2: 2, isTiebreak: false, tiebreakScore: null }],
  currentGame: { player1: 0, player2: 0, isDeuce: false, advantage: null },
  server: 'player1' as const,
  isFinished: false,
  winner: null,
  setsWon: { player1: 0, player2: 0 },
};

export function renderPlayerCard(
  overrides: Partial<React.ComponentProps<typeof PlayerCard>> = {},
) {
  const defaultProps = {
    player: basePlayer,
    side: 'player1' as const,
    scoreState: baseState,
    isServing: false,
    isSetPoint: false,
    isBreakPoint: false,
    isWinner: false,
    onPoint: jest.fn(),
    onSwipeDown: jest.fn(),
    ...overrides,
  };
  return { ...render(<PlayerCard {...defaultProps} />), props: defaultProps };
}
