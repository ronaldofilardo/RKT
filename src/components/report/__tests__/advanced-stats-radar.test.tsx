/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { PerformanceRadarSection } from '../advanced-stats-radar';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import type { TimelinePoint } from '@/core/scoring/types';

function createMockPoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
  return {
    pointNumber: 1,
    server: 'player1',
    receiver: 'player2',
    serverScore: '0',
    receiverScore: '0',
    setNumber: 1,
    gameNumber: 1,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    winner: 'PLAYER_1',
    isBreakPoint: false,
    isGamePoint: false,
    isSetPoint: false,
    isMatchPoint: false,
    isTiebreak: false,
    type: 'WINNER',
    firstServeIn: true,
    isSecondServe: false,
    secondServeIn: false,
    rallyLength: 3,
    pointDetails: {} as any,
    ...overrides,
  };
}

describe('PerformanceRadarSection', () => {
  const p1Points = Array.from({ length: 10 }, (_, idx) =>
    createMockPoint({
      pointNumber: idx + 1,
      server: 'player1',
      winner: 'PLAYER_1',
      type: idx === 0 ? 'ACE' : 'WINNER',
      gameScore: idx === 9 ? { player1: 3, player2: 0 } : { player1: 0, player2: 0 },
    }),
  );
  const p2Points = Array.from({ length: 10 }, (_, idx) =>
    createMockPoint({
      pointNumber: idx + 11,
      server: 'player2',
      winner: 'PLAYER_2',
      type: idx === 0 ? 'FORCED_ERROR' : 'WINNER',
      gameScore: idx === 9 ? { player1: 0, player2: 3 } : { player1: 0, player2: 0 },
    }),
  );

  const stats = computeAdvancedStats([...p1Points, ...p2Points]);

  it('renderiza título do radar e nomes dos jogadores', () => {
    render(<PerformanceRadarSection stats={stats} player1Name="Carlos" player2Name="Rafael" />);
    expect(screen.getByText('Radar de Desempenho')).toBeInTheDocument();
    expect(screen.getAllByText('Carlos').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Rafael').length).toBeGreaterThanOrEqual(1);
  });

  it('renderiza o SVG do radar com rótulos curtos e barras com nomes completos', () => {
    render(<PerformanceRadarSection stats={stats} player1Name="Carlos" player2Name="Rafael" />);
    expect(screen.getByRole('img', { name: /Radar de desempenho/i })).toBeInTheDocument();
    expect(screen.getAllByText('1º Saque').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('% pts 1º S')).toBeInTheDocument();
    expect(screen.getByText('% pontos ganhos com 1º saque')).toBeInTheDocument();
    expect(screen.getAllByText('2º Saque').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('% pts 2º S')).toBeInTheDocument();
    expect(screen.getByText('% pontos ganhos com 2º saque')).toBeInTheDocument();
    expect(screen.getAllByText('Agressividade').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Consistência').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('% dev 1º S')).toBeInTheDocument();
    expect(screen.getByText('% pontos ganhos dev. 1º saque')).toBeInTheDocument();
    expect(screen.getByText('% dev 2º S')).toBeInTheDocument();
    expect(screen.getByText('% pontos ganhos dev. 2º saque')).toBeInTheDocument();
    expect(screen.getAllByText('Resiliência').length).toBeGreaterThanOrEqual(1);
  });

  it('remove Pontos Totais e Pts por EF do Adversário das barras do radar', () => {
    render(<PerformanceRadarSection stats={stats} player1Name="Carlos" player2Name="Rafael" />);
    expect(screen.queryByText('Pontos Totais')).not.toBeInTheDocument();
    expect(screen.queryByText('Pts por EF do Adversário')).not.toBeInTheDocument();
  });

  it('organiza radar e barras lado a lado no desktop via grid responsivo', () => {
    render(<PerformanceRadarSection stats={stats} player1Name="Carlos" player2Name="Rafael" />);
    const grid = screen.getByTestId('radar-layout-grid');
    expect(grid).toHaveClass('grid-cols-1', 'lg:grid-cols-[minmax(320px,380px)_1fr]');
  });
});
