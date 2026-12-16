/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, within } from '@testing-library/react';
import { AdvancedStatsHeader } from '../advanced-stats-header';
import type { AdvancedMatchStats } from '@/core/report/compute-stats';
import type { ReportData } from '@/app/match/[id]/report/report.types';

function makeStats(p1Games: number, p2Games: number): AdvancedMatchStats {
  return {
    durations: {
      totalDurationMinutes: 116,
      effectiveDurationMinutes: 42,
      effectiveSecondsPerPoint: 10.3,
      setDurations: [],
    },
    setBreakdown: [
      {
        setNumber: 1,
        totalPoints: 20,
        p1Points: 12,
        p2Points: 8,
        p1Games,
        p2Games,
        isTiebreak: false,
        isMatchTiebreak: false,
        p1Aces: 0,
        p2Aces: 0,
        p1Winners: 0,
        p2Winners: 0,
        p1Errors: 0,
        p2Errors: 0,
      },
    ],
  } as unknown as AdvancedMatchStats;
}

function makeReport(overrides: Partial<ReportData> = {}): ReportData {
  return {
    matchId: 'match-header-1',
    matchType: 'SINGLES',
    player1: { id: 'p1', name: 'Juca Balas' },
    player2: { id: 'p2', name: 'SonMy' },
    format: 'BEST_OF_3',
    courtType: 'CLAY',
    tournamentName: 'Open Classic',
    category: '1a rodada',
    round: 'Final',
    state: 'FINISHED',
    winnerId: 'p1',
    timelinePoints: [],
    scoreState: {
      state: {
        sets: [
          { player1: 6, player2: 4, isTiebreak: false },
          { player1: 6, player2: 2, isTiebreak: false },
        ],
        isFinished: true,
        winner: 'player1',
      },
    },
    ...overrides,
  } as unknown as ReportData;
}

describe('AdvancedStatsHeader — parciais e metadados lado a lado', () => {
  it('renderiza ScoreboardCard com parciais e metadados sem logo ao lado', () => {
    const report = makeReport();
    const stats = makeStats(6, 4);

    render(<AdvancedStatsHeader report={report} stats={stats} player1Name="Juca Balas" player2Name="SonMy" />);

    expect(screen.queryByAltText('RKT Tennis')).not.toBeInTheDocument();
    expect(screen.getByText('Juca Balas')).toBeInTheDocument();
    expect(screen.getAllByText('SonMy').length).toBeGreaterThanOrEqual(2);

    const table = screen.getByRole('table');
    expect(within(table).getByText('J. Balas')).toBeInTheDocument();
    expect(within(table).getByText('SonMy')).toBeInTheDocument();
    expect(within(table).getAllByText('6')).toHaveLength(2);
    expect(within(table).getByText('4')).toBeInTheDocument();
    expect(within(table).getByText('2')).toBeInTheDocument();

    expect(screen.getByText('Evento')).toBeInTheDocument();
    expect(screen.getByText('Open Classic')).toBeInTheDocument();
    expect(screen.getByText('Piso & Clima')).toBeInTheDocument();
    expect(screen.getByText('Saibro')).toBeInTheDocument();
    expect(screen.getByText('Tempo Total')).toBeInTheDocument();
    expect(screen.getByText('116 min')).toBeInTheDocument();
    expect(screen.getByText('Tempo Efetivo (est.)')).toBeInTheDocument();
    expect(screen.getByText('42 min')).toBeInTheDocument();
  });

  it('usa fallback de setBreakdown sem injetar set fantasma 2-2 em SHORT_SET_2V2_NO_AD finalizada', () => {
    const report = makeReport({ scoreState: null, format: 'SHORT_SET_2V2_NO_AD', state: 'FINISHED' });
    const stats = makeStats(6, 3);

    render(<AdvancedStatsHeader report={report} stats={stats} player1Name="Juca Balas" player2Name="SonMy" />);

    const table = screen.getByRole('table');
    expect(within(table).getByText('6')).toBeInTheDocument();
    expect(within(table).getByText('3')).toBeInTheDocument();
    expect(within(table).queryByText('2')).not.toBeInTheDocument();
  });
});
