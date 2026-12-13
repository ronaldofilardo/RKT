/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { PerformanceRadarSection } from '../advanced-stats-radar';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import type { TimelinePoint } from '@/core/scoring/types';

function makePoint(overrides: Partial<TimelinePoint> = {}): TimelinePoint {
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
    ...overrides,
  };
}

describe('Radar de 9 eixos — omissões por amostra', () => {
  it('omite Agressividade e Resiliência quando amostra < 10 e sem dados de pressão', () => {
    const pts = [
      makePoint({ pointNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'ACE' }),
      makePoint({ pointNumber: 2, server: 'player2', winner: 'PLAYER_2', type: 'FORCED_ERROR' }),
    ];
    const stats = computeAdvancedStats(pts);
    render(<PerformanceRadarSection stats={stats} player1Name="Ana" player2Name="Bia" />);

    expect(screen.queryByText('Agressividade')).not.toBeInTheDocument();
    expect(screen.queryByText('Resiliência')).not.toBeInTheDocument();
    expect(screen.queryByText('Pontos Totais')).not.toBeInTheDocument();
    expect(screen.getByText('Pts por EF do Adversário')).toBeInTheDocument();
    expect(screen.getAllByText('Consistência').length).toBeGreaterThanOrEqual(1);
  });
});
