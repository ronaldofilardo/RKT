/**
 * @jest-environment jsdom
 */
import { screen } from '@testing-library/react';
import { baseState, renderPlayerCard } from './PlayerCardTestKit';

describe('PlayerCard — getGameProgressRatio', () => {
  it('retorna 0 para scoreState null', () => {
    const { container } = renderPlayerCard({ scoreState: null });
    const bar = container.querySelector('[style*="width: 0%"]');
    expect(bar).toBeInTheDocument();
  });

  it('retorna progresso de 75% quando está em deuce sem vantagem', () => {
    const { container } = renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { player1: 0, player2: 0, isDeuce: true, advantage: null },
      },
    });
    const bar = container.querySelector('[style*="width: 75%"]');
    expect(bar).toBeInTheDocument();
  });

  it('retorna progresso de 100% quando tem vantagem', () => {
    const { container } = renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { player1: 0, player2: 0, isDeuce: true, advantage: 'player1' },
      },
    });
    const bar = container.querySelector('[style*="width: 100%"]');
    expect(bar).toBeInTheDocument();
  });

  it('retorna progresso baseado no índice do ponto para game normal', () => {
    const { container } = renderPlayerCard({
      scoreState: {
        ...baseState,
        currentGame: { player1: 2, player2: 0, isDeuce: false, advantage: null },
      },
    });
    const bar = container.querySelector('[style*="width: 50%"]');
    expect(bar).toBeInTheDocument();
  });
});

describe('PlayerCard — setsWon', () => {
  it('renderiza bolinhas de sets ganhos', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        setsWon: { player1: 2, player2: 1 },
      },
    });
    const dots = screen.getByTestId('player-card').querySelectorAll('.rounded-full.bg-telemetry-text-primary');
    expect(dots.length).toBe(2);
  });

  it('mostra 0 bolinhas quando setsWon é 0', () => {
    renderPlayerCard({
      scoreState: {
        ...baseState,
        setsWon: { player1: 0, player2: 0 },
      },
    });
    const dots = screen.getByTestId('player-card').querySelectorAll('.rounded-full.bg-gray-900');
    expect(dots.length).toBe(0);
  });
});

describe('PlayerCard — aria-label', () => {
  it('tem aria-label correto com nome do jogador', () => {
    renderPlayerCard();
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', '+ Ponto J. A');
  });
});

describe('PlayerCard — isServing', () => {
  it('exibe o ícone SVG de bolinha de tênis e indicador de saque quando isServing é true', () => {
    renderPlayerCard({ isServing: true });
    const serverElement = screen.getByLabelText('Sacador');
    expect(serverElement).toBeInTheDocument();
    expect(serverElement.querySelector('svg')).toBeInTheDocument();
  });

  it('NÃO exibe a bolinha de tênis quando isServing é false', () => {
    renderPlayerCard({ isServing: false });
    expect(screen.queryByLabelText('Sacador')).toBeNull();
  });
});
