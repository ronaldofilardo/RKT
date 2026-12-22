/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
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

describe('FioDoJogoRibbon — título e iniciais de definição', () => {
  it('exibe título "Ponto a Ponto" e dica sem o termo "fita"', () => {
    render(
      <FioDoJogoRibbon
        ribbonPoints={[makePoint()]}
        inspectedPoint={null}
        onInspect={jest.fn()}
        player1Name="Ana"
        player2Name="Bia"
      />,
    );

    expect(screen.getByText('Ponto a Ponto')).toBeInTheDocument();
    expect(screen.queryByText(/fita/i)).toBeNull();
    expect(screen.getByText('Dica: clique em qualquer ponto para abrir a telemetria do lance.')).toBeInTheDocument();
  });

  it('renderiza A, W, DF, EF e ENF com destaque visual para break point sem sobrescrever o texto', () => {
    const points = [
      makePoint({ pointNumber: 1, type: 'ACE' }),
      makePoint({ pointNumber: 2, type: 'WINNER' }),
      makePoint({ pointNumber: 3, type: 'DOUBLE_FAULT' }),
      makePoint({ pointNumber: 4, type: 'FORCED_ERROR' }),
      makePoint({ pointNumber: 5, type: 'UNFORCED_ERROR', isBreakPoint: true }),
    ];

    render(
      <FioDoJogoRibbon
        ribbonPoints={points}
        inspectedPoint={null}
        onInspect={jest.fn()}
        player1Name="Ana"
        player2Name="Bia"
      />,
    );

    const beads = screen.getAllByTestId('point-bead');
    expect(beads.map((b) => b.textContent)).toEqual(['A', 'W', 'DF', 'EF', 'ENF']);
    expect(beads[4]).toHaveClass('text-[7px]');
    expect(beads[4]).toHaveAttribute('data-break-point', 'true');
    expect(beads[4]).toHaveAttribute('aria-label', expect.stringContaining('Break point'));
  });
});
