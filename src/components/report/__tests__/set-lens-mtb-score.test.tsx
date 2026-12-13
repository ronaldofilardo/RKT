/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { SetLensSection } from '../advanced-stats-set-lens-section';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import type { TimelinePoint } from '@/core/scoring/types';
import type { ReportData } from '@/app/match/[id]/report/report.types';

function makeMtbPoint(num: number, winner: 'PLAYER_1' | 'PLAYER_2', type: TimelinePoint['type']): TimelinePoint {
  return {
    pointNumber: num,
    server: 'player1',
    receiver: 'player2',
    serverScore: '0',
    receiverScore: '0',
    setNumber: 1,
    gameNumber: 1,
    gameScore: { player1: 0, player2: 0 },
    gamesScore: { player1: 0, player2: 0 },
    winner,
    isBreakPoint: false,
    isGamePoint: false,
    isSetPoint: false,
    isMatchPoint: false,
    isTiebreak: true,
    type,
    firstServeIn: true,
    isSecondServe: false,
    secondServeIn: false,
    rallyLength: 3,
  };
}

describe('SetLensSection — Match Tie Break e separação EF/ENF', () => {
  const mtbPoints: TimelinePoint[] = [
    ...Array.from({ length: 10 }, (_, idx) => makeMtbPoint(idx + 1, 'PLAYER_1', 'WINNER')),
    ...Array.from({ length: 6 }, (_, idx) => makeMtbPoint(idx + 11, 'PLAYER_2', 'DOUBLE_FAULT')),
  ];
  const stats = computeAdvancedStats(mtbPoints, 'MATCH_TB_10');
  const report = {
    matchId: 'mtb-1',
    player1: { id: 'p1', name: 'Guga' },
    player2: { id: 'p2', name: 'Andre' },
    format: 'MATCH_TB_10',
    timelinePoints: mtbPoints,
    state: 'FINISHED',
  } as unknown as ReportData;

  it('mostra MTB no seletor sem placar e parcial 10 vs 6 sem 1x1', () => {
    render(<SetLensSection stats={stats} player1Name="Guga" player2Name="Andre" report={report} />);
    const tab = screen.getByRole('tab', { name: 'MTB' });
    expect(tab).toBeInTheDocument();
    expect(tab).not.toHaveTextContent(/10|6|1x1/);
    const card = screen.getByTestId('set-winner-highlight');
    expect(card).toHaveTextContent('10');
    expect(card).toHaveTextContent('6');
    expect(card).not.toHaveTextContent('1x1');
  });

  it('mantém DOUBLE_FAULT fora de ENF e EF na tabela por set', () => {
    render(<SetLensSection stats={stats} player1Name="Guga" player2Name="Andre" report={report} />);
    expect(screen.getByText('Erros Não Forçados (ENF)')).toBeInTheDocument();
    expect(screen.getByText('Erros Forçados (EF)')).toBeInTheDocument();
    expect(stats.setBreakdown[0].p1UnforcedErrors).toBe(0);
    expect(stats.setBreakdown[0].p1ForcedErrors).toBe(0);
  });
});
