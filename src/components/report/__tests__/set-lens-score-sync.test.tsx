/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { SetLensSection } from '../advanced-stats-set-lens-section';
import { parseReportScoreState } from '../report-scoreboard.logic';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import type { TimelinePoint } from '@/core/scoring/types';
import type { ReportData } from '@/app/match/[id]/report/report.types';

function makePoint(pointNumber: number, winner: 'PLAYER_1' | 'PLAYER_2'): TimelinePoint {
  return {
    pointNumber,
    server: 'player1',
    receiver: 'player2',
    serverScore: '0',
    receiverScore: '0',
    setNumber: 1,
    gameNumber: 1,
    gameScore: { player1: 15, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    winner,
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
  };
}

function buildReport(scoreState: unknown): ReportData {
  const points = [makePoint(1, 'PLAYER_1'), makePoint(2, 'PLAYER_2')];
  return {
    matchId: 'match-sync-1',
    player1: { id: 'p1', name: 'Juca Balas' },
    player2: { id: 'p2', name: 'SonMy' },
    format: 'BEST_OF_3',
    timelinePoints: points,
    scoreState,
    state: 'FINISHED',
  } as unknown as ReportData;
}

describe('SetLensSection — reconciliação com scoreState', () => {
  it('habilita troca para Set 2 e exibe placar real quando só Set 1 tem pontos', () => {
    const report = buildReport({
      sets: [
        { player1: 6, player2: 4, isTiebreak: false },
        { player1: 6, player2: 2, isTiebreak: false },
      ],
    });
    const stats = computeAdvancedStats(report.timelinePoints, 'BEST_OF_3');

    render(<SetLensSection stats={stats} player1Name="Juca Balas" player2Name="SonMy" report={report} />);

    const tabAll = screen.getByRole('tab', { name: 'Jogo Todo' });
    const tab1 = screen.getByRole('tab', { name: 'Set 1' });
    const tab2 = screen.getByRole('tab', { name: 'Set 2' });
    expect(tabAll).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByTestId('set-winner-highlight')).not.toBeInTheDocument();

    fireEvent.click(tab1);
    expect(tab1).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByTestId('set-winner-highlight')).getByText('6')).toBeInTheDocument();
    expect(within(screen.getByTestId('set-winner-highlight')).getByText('4')).toBeInTheDocument();

    fireEvent.click(tab2);

    expect(tab2).toHaveAttribute('aria-selected', 'true');
    expect(within(screen.getByTestId('set-winner-highlight')).getByText('6')).toBeInTheDocument();
    expect(within(screen.getByTestId('set-winner-highlight')).getByText('2')).toBeInTheDocument();
  });

  it('preserva parcial do tiebreak em set regular 7-6 encerrado com isTiebreak false', () => {
    const report = buildReport({
      sets: [{ player1: 7, player2: 6, isTiebreak: false, tiebreakScore: { player1: 7, player2: 4 } }],
    });
    const stats = computeAdvancedStats(report.timelinePoints, 'BEST_OF_3');

    render(<SetLensSection stats={stats} player1Name="Juca Balas" player2Name="SonMy" report={report} />);

    expect(screen.queryByRole('tab', { name: 'Jogo Todo' })).not.toBeInTheDocument();
    const card = screen.getByTestId('set-winner-highlight');
    expect(within(card).getAllByText('7')).toHaveLength(2);
    expect(within(card).getByText('6')).toBeInTheDocument();
    expect(within(card).getByText('4')).toBeInTheDocument();
  });

  it('interpreta scoreState em wrapper { state } sem history e como string JSON', () => {
    const wrapped = parseReportScoreState({
      state: { sets: [{ player1: 6, player2: 3, isTiebreak: false }] },
    }, 'BEST_OF_3');
    const serialized = parseReportScoreState(
      JSON.stringify({ sets: [{ player1: 6, player2: 1, isTiebreak: false }] }),
      'BEST_OF_3',
    );

    expect(wrapped?.sets).toEqual([{ player1: 6, player2: 3, isTiebreak: false }]);
    expect(serialized?.sets).toEqual([{ player1: 6, player2: 1, isTiebreak: false }]);
  });
});
