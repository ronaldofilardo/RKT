/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { HeatmapSection } from '@/components/report/advanced-stats-heatmap-section';
import { computeHeatmapData } from '@/core/report/heatmap-stats.logic';
import type { TimelinePoint } from '@/core/scoring/types';

function makePoint(
  n: number,
  winner: 'PLAYER_1' | 'PLAYER_2',
  type: string,
  rallyDetails: Record<string, unknown> | null,
): TimelinePoint {
  return {
    pointNumber: n,
    server: 'player1',
    receiver: 'player2',
    serverScore: '0',
    receiverScore: '0',
    setNumber: 1,
    gameNumber: 1,
    gamesScore: { player1: 0, player2: 0 },
    winner,
    isBreakPoint: false,
    isGamePoint: false,
    isSetPoint: false,
    isMatchPoint: false,
    isTiebreak: false,
    type,
    firstServeIn: true,
    isSecondServe: false,
    secondServeIn: false,
    rallyLength: 3,
    rallyDetails: rallyDetails as never,
  };
}

const zone = { x: 50, y: 60, side: 'receiver' as const };

let ctxMock: Record<string, jest.Mock>;

// jsdom não implementa canvas 2D — devolve um stub com os métodos usados.
beforeEach(() => {
  const gradient = { addColorStop: jest.fn() };
  ctxMock = {
    clearRect: jest.fn(),
    save: jest.fn(),
    translate: jest.fn(),
    rotate: jest.fn(),
    restore: jest.fn(),
    fillRect: jest.fn(),
    beginPath: jest.fn(), closePath: jest.fn(),
    arc: jest.fn(),
    fill: jest.fn(),
    stroke: jest.fn(),
    moveTo: jest.fn(),
    lineTo: jest.fn(),
    strokeRect: jest.fn(),
    createRadialGradient: jest.fn(() => gradient),
  };
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(ctxMock as never);
});

afterAll(() => {
  jest.restoreAllMocks();
});

function renderSection(points: TimelinePoint[]) {
  const stats = { heatmap: computeHeatmapData(points) };
  render(
    <HeatmapSection stats={stats as never} player1Name="Ana" player2Name="Bia" report={{ courtType: 'CLAY' } as never} />,
  );
}

describe('HeatmapSection — duas quadras por jogador com filtros', () => {
  it('não renderiza com menos de 3 piques marcados', () => {
    renderSection([
      makePoint(1, 'PLAYER_1', 'WINNER', { courtZone: zone }),
      makePoint(2, 'PLAYER_2', 'WINNER', { courtZone: zone }),
    ]);
    expect(screen.queryByText(/Quique da Bola/)).not.toBeInTheDocument();
  });

  it('renderiza duas quadras rotacionadas em 180° e filtra cada jogador independentemente', () => {
    renderSection([
      makePoint(1, 'PLAYER_1', 'WINNER', { courtZone: zone, golpe: 'fh' }),
      makePoint(2, 'PLAYER_1', 'ACE', { courtZone: { ...zone, x: 20 } }),
      makePoint(3, 'PLAYER_2', 'WINNER', { courtZone: { ...zone, x: 10 }, golpe: 'bh' }),
      makePoint(4, 'PLAYER_2', 'UNFORCED_ERROR', { courtZone: { ...zone, y: 90 }, golpe: 'bh' }),
    ]);

    expect(screen.getByText(/Quique da Bola — Heatmap/)).toBeInTheDocument();
    expect(screen.getByText(/4 quiques marcados/)).toBeInTheDocument();
    expect(ctxMock.translate).toHaveBeenCalledWith(260, 440);
    expect(ctxMock.rotate).toHaveBeenCalledWith(Math.PI);
    expect(screen.getByRole('img', { name: 'Heatmap de quiques — Ana (3 marcações)' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Heatmap de quiques — Bia (1 marcações)' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Ace (1)' }));
    expect(screen.getByRole('img', { name: 'Heatmap de quiques — Ana (1 marcações)' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Heatmap de quiques — Bia (1 marcações)' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Limpar' }));
    expect(screen.getByRole('img', { name: 'Heatmap de quiques — Ana (3 marcações)' })).toBeInTheDocument();
  });

  it('filtra por detalhe do ponto via select do atleta', () => {
    renderSection([
      makePoint(1, 'PLAYER_1', 'WINNER', { courtZone: zone, golpe: 'fh', direcao: 'cruzada' }),
      makePoint(2, 'PLAYER_1', 'WINNER', { courtZone: { ...zone, x: 30 }, golpe: 'bh', direcao: 'paralela' }),
      makePoint(3, 'PLAYER_2', 'WINNER', { courtZone: { ...zone, x: 70 }, golpe: 'fh' }),
    ]);

    fireEvent.change(screen.getByLabelText('Filtrar Direção de Ana'), { target: { value: 'cruzada' } });
    expect(screen.getByRole('img', { name: 'Heatmap de quiques — Ana (1 marcações)' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Heatmap de quiques — Bia (1 marcações)' })).toBeInTheDocument();
  });
});
