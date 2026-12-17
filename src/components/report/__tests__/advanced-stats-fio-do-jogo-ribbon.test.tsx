/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import type { TimelinePoint } from '@/core/scoring/types';
import { FioDoJogoRibbon } from '../advanced-stats-fio-do-jogo-ribbon';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    winner: 'PLAYER_1',
    type: 'WINNER',
    server: 'player1',
    isFirstServe: true,
    isSecondServe: false,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    setNumber: 1,
    isBreakPoint: false,
    isGameBall: false,
    isSetBall: false,
    rallyLength: 2,
    rallyDetails: null,
    isTiebreak: false,
    pointDetails: {} as TimelinePoint['pointDetails'],
    ...overrides,
  };
}

describe('FioDoJogoRibbon', () => {
  it('retorna vazio quando não há pontos', () => {
    const { container } = render(
      <FioDoJogoRibbon ribbonPoints={[]} inspectedPoint={null} onInspect={jest.fn()} player1Name="Ana" player2Name="Bia" />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renderiza nomes de duplas nas duas linhas e posiciona beads apenas no vencedor', () => {
    const points = [
      makePoint({ pointNumber: 1, winner: 'PLAYER_1', type: 'ACE' }),
      makePoint({ pointNumber: 2, winner: 'PLAYER_2', type: 'DOUBLE_FAULT' }),
    ];

    render(
      <FioDoJogoRibbon
        ribbonPoints={points}
        inspectedPoint={null}
        onInspect={jest.fn()}
        player1Name="Ana / Bia"
        player2Name="Carla / Dani"
      />,
    );

    expect(screen.getByText('Ana / Bia')).toBeInTheDocument();
    expect(screen.getByText('Carla / Dani')).toBeInTheDocument();
    const beads = screen.getAllByTestId('point-bead');
    expect(beads).toHaveLength(2);
    expect(beads[0]).toHaveAttribute('data-point-number', '1');
    expect(beads[1]).toHaveAttribute('data-point-number', '2');
  });

  it('renderiza divisórias de game e de set com badges S1 e S2', () => {
    const points = [
      makePoint({ pointNumber: 1, setNumber: 1, gamesScore: { player1: 0, player2: 0 }, gameScore: { player1: 3, player2: 0 } }),
      makePoint({ pointNumber: 2, setNumber: 1, gamesScore: { player1: 1, player2: 0 }, gameScore: { player1: 1, player2: 0 } }),
      makePoint({ pointNumber: 3, setNumber: 2, gamesScore: { player1: 0, player2: 0 }, gameScore: { player1: 1, player2: 0 } }),
    ];

    render(
      <FioDoJogoRibbon ribbonPoints={points} inspectedPoint={null} onInspect={jest.fn()} player1Name="Ana" player2Name="Bia" />,
    );

    expect(screen.getByTestId('ribbon-set-marker')).toHaveTextContent('S1');
    expect(screen.getByTestId('ribbon-game-divider')).toBeInTheDocument();
    expect(screen.getByTestId('ribbon-set-divider')).toHaveTextContent('S2');
  });

  it('exibe placar real, sacador individual, pressão e permite navegar pelos botões', () => {
    const onInspect = jest.fn();
    const first = makePoint({ pointNumber: 6, setNumber: 2, winner: 'PLAYER_2', isBreakPoint: true, server: 'player1', serverId: 'p1', gameScore: { player1: 1, player2: 2 } });
    const second = makePoint({ pointNumber: 7, setNumber: 2, winner: 'PLAYER_2', server: 'player1', serverId: 'p1', gameScore: { player1: 1, player2: 3 } });

    render(
      <FioDoJogoRibbon
        ribbonPoints={[first, second]}
        inspectedPoint={first}
        onInspect={onInspect}
        player1Name="Ana / Clara"
        player2Name="Bia / Dani"
        playerNameById={{ p1: 'Ana' }}
      />,
    );

    expect(screen.getByText(/Ponto #6/i)).toBeInTheDocument();
    expect(screen.getByText(/Set 2 · Games 0–0 · 15x30/i)).toBeInTheDocument();
    expect(screen.getByText(/Sacador: Ana \(1º saque\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('ribbon-pressure-badge')).toHaveTextContent('Break convertido');

    expect(screen.getByRole('button', { name: 'Ponto anterior' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Próximo ponto' }));
    expect(onInspect).toHaveBeenCalledWith(second);
  });
});
