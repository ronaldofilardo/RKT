/**
 * @jest-environment jsdom
 */
import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { SetLensSection } from '../advanced-stats-set-lens-section';
import { aggregateMatchBreakdown } from '../set-lens-all-match.logic';
import { computeAdvancedStats } from '@/core/report/compute-stats';
import type { TimelinePoint } from '@/core/scoring/types';
import type { ReportData } from '@/app/match/[id]/report/report.types';

function makePoint(pointNumber: number, setNumber: number, winner: 'PLAYER_1' | 'PLAYER_2', type: TimelinePoint['type'], isTiebreak = false): TimelinePoint {
  return {
    pointNumber, server: 'player1', receiver: 'player2', serverScore: '0', receiverScore: '0',
    setNumber, gameNumber: 1, gameScore: { player1: 0, player2: 0 }, gamesScore: { player1: 0, player2: 0 },
    winner, isBreakPoint: false, isGamePoint: false, isSetPoint: false, isMatchPoint: false,
    isTiebreak, type, firstServeIn: true, isSecondServe: false, secondServeIn: false, rallyLength: 3,
  };
}

describe('SetLensSection — opção Jogo Todo (unificada do Radar de Desempenho)', () => {
  it('abre em Jogo Todo quando há mais de 1 set, oculta score card e exibe métricas canônicas', () => {
    const pts = [
      makePoint(1, 1, 'PLAYER_1', 'ACE'),
      makePoint(2, 1, 'PLAYER_1', 'WINNER'),
      makePoint(3, 2, 'PLAYER_2', 'DOUBLE_FAULT'),
      makePoint(4, 2, 'PLAYER_2', 'UNFORCED_ERROR'),
    ];
    const stats = computeAdvancedStats(pts, 'BEST_OF_3');
    const report = {
      matchId: 'all-1', player1: { id: 'p1', name: 'Carlos' }, player2: { id: 'p2', name: 'Rafael' },
      format: 'BEST_OF_3', timelinePoints: pts, state: 'FINISHED',
      scoreState: { sets: [{ player1: 6, player2: 4, isTiebreak: false }, { player1: 3, player2: 6, isTiebreak: false }] },
    } as unknown as ReportData;

    render(<SetLensSection stats={stats} player1Name="Carlos" player2Name="Rafael" report={report} />);

    expect(screen.getByRole('tab', { name: 'Jogo Todo' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByTestId('set-winner-highlight')).not.toBeInTheDocument();
    expect(screen.getByText(/Radar de Desempenho \(Jogo Todo\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Estatísticas Comparativas \(Jogo Todo\)/i)).toBeInTheDocument();
    expect(screen.getAllByText('1º Saque em Quadra').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Agressividade').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Consistência').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('tab', { name: 'Set 1' }));
    expect(screen.getByTestId('set-winner-highlight')).toBeInTheDocument();
    expect(screen.getByText(/Radar de Desempenho \(Set 1\)/i)).toBeInTheDocument();
  });

  it('oculta a aba Jogo Todo quando a partida tem apenas 1 set', () => {
    const pts = [makePoint(1, 1, 'PLAYER_1', 'WINNER')];
    const stats = computeAdvancedStats(pts, 'BEST_OF_3');
    const report = {
      matchId: 'one-set', player1: { id: 'p1', name: 'Carlos' }, player2: { id: 'p2', name: 'Rafael' },
      format: 'BEST_OF_3', timelinePoints: pts, state: 'IN_PROGRESS',
      scoreState: { sets: [{ player1: 4, player2: 2, isTiebreak: false }] },
    } as unknown as ReportData;

    render(<SetLensSection stats={stats} player1Name="Carlos" player2Name="Rafael" report={report} />);

    expect(screen.queryByRole('tab', { name: 'Jogo Todo' })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Set 1' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByTestId('set-winner-highlight')).toBeInTheDocument();
  });

  it('aggregateMatchBreakdown ignora Match Tiebreak em games e mantém DOUBLE_FAULT fora de ENF/EF', () => {
    const pts = [
      makePoint(1, 1, 'PLAYER_1', 'WINNER'),
      makePoint(2, 2, 'PLAYER_2', 'UNFORCED_ERROR'),
      makePoint(3, 3, 'PLAYER_2', 'DOUBLE_FAULT', true),
    ];
    const stats = computeAdvancedStats(pts, 'BEST_OF_3_MATCH_TB');
    const aggregated = aggregateMatchBreakdown([
      { ...stats.setBreakdown[0], p1Games: 6, p2Games: 4, isMatchTiebreak: false },
      { ...stats.setBreakdown[1], p1Games: 4, p2Games: 6, isMatchTiebreak: false },
      { ...stats.setBreakdown[2], p1Games: 1, p2Games: 0, isMatchTiebreak: true },
    ], stats);

    expect(aggregated.p1Games).toBe(10);
    expect(aggregated.p2Games).toBe(10);
    expect(aggregated.p1UnforcedErrors).toBe(1);
    expect(aggregated.p1ForcedErrors).toBe(0);
    expect(aggregated.p1Errors).toBe(2);
  });
});
