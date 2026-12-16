/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { PerformanceRadarSection } from '../advanced-stats-radar';
import { computeAggressivenessValues } from '../radar-axes-builder.logic';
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

describe('Radar de eixos — Agressividade relativa e omissões', () => {
  it('inclui Agressividade mesmo em amostra < 10 e omite Resiliência e Pts por EF do Adversário', () => {
    const pts = [
      makePoint({ pointNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'ACE' }),
      makePoint({ pointNumber: 2, server: 'player2', winner: 'PLAYER_2', type: 'FORCED_ERROR' }),
    ];
    const stats = computeAdvancedStats(pts);
    render(<PerformanceRadarSection stats={stats} player1Name="Ana" player2Name="Bia" />);

    expect(screen.getAllByText('Agressividade').length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText('Resiliência')).not.toBeInTheDocument();
    expect(screen.queryByText('Pontos Totais')).not.toBeInTheDocument();
    expect(screen.queryByText('Pts por EF do Adversário')).not.toBeInTheDocument();
    expect(screen.getAllByText('Consistência').length).toBeGreaterThanOrEqual(1);
  });

  it('atribui 100% de agressividade ao maior (winner + ace + EF do adv) e proporcional ao adversário', () => {
    const pts = [
      makePoint({ pointNumber: 1, server: 'player1', winner: 'PLAYER_1', type: 'ACE' }),
      makePoint({ pointNumber: 2, server: 'player1', winner: 'PLAYER_1', type: 'WINNER' }),
      makePoint({ pointNumber: 3, server: 'player2', winner: 'PLAYER_1', type: 'WINNER' }),
      makePoint({ pointNumber: 4, server: 'player2', winner: 'PLAYER_1', type: 'FORCED_ERROR' }),
      makePoint({ pointNumber: 5, server: 'player2', winner: 'PLAYER_2', type: 'WINNER' }),
      makePoint({ pointNumber: 6, server: 'player1', winner: 'PLAYER_2', type: 'FORCED_ERROR' }),
    ];
    const stats = computeAdvancedStats(pts);
    const result = computeAggressivenessValues(stats);

    expect(result.p1Pct).toBe(100);
    expect(result.p2Pct).toBe(50);
  });

  it('retorna 0% para ambos quando ninguém soma winners, aces ou EF do adversário', () => {
    const pts = [makePoint({ pointNumber: 1, server: 'player1', winner: 'PLAYER_2', type: 'DOUBLE_FAULT' })];
    const stats = computeAdvancedStats(pts);
    const result = computeAggressivenessValues(stats);

    expect(result).toEqual({ p1Pct: 0, p2Pct: 0 });
  });
});
