/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { SpectatorPoint } from '@/core/spectate';
import { SpectatorTimeline } from '../SpectatorTimeline';
import { getWinnerInitials } from '../spectator-timeline-initials.logic';
import { badgeClass } from '../spectator-timeline-badge.logic';

function makePoint(overrides: Partial<SpectatorPoint>): SpectatorPoint {
  return {
    id: 'p1', seq: 1, setNumber: 1, gameNumber: 1, scoreAfter: '0-15',
    winnerSide: 'side1', serverSide: 'side2', type: 'WINNER',
    details: null, isBreakPoint: false, receivedLate: false,
    ...overrides,
  };
}

describe('SpectatorTimeline — clareza, sem duplicação e iniciais anonimizadas', () => {
  it('mostra o Game apenas no ponto mais recente do mesmo game', () => {
    const points = [
      makePoint({ id: 'p1', seq: 1, gameNumber: 1, scoreAfter: '0-15', winnerSide: 'side2' }),
      makePoint({ id: 'p2', seq: 2, gameNumber: 1, scoreAfter: '15-15', winnerSide: 'side1', type: 'DOUBLE_FAULT' }),
      makePoint({ id: 'p3', seq: 3, gameNumber: 1, scoreAfter: '30-15', winnerSide: 'side1', type: 'ACE' }),
    ];
    render(<SpectatorTimeline points={points} side1Label="Lucas Pereira" side2Label="Atleta #123456" viewMode="list" />);

    expect(screen.getByText('Ponto de: L.P.')).toBeInTheDocument();
    expect(screen.getByText('Ponto de: #123456')).toBeInTheDocument();
    expect(screen.getByText('G1 · 30-15')).toBeInTheDocument();
    expect(screen.getByText('15-15')).toBeInTheDocument();
    expect(screen.getByText('0-15')).toBeInTheDocument();
    expect(screen.queryByText('G1 · 15-15')).not.toBeInTheDocument();
    expect(screen.getByText('1º ACE')).toBeInTheDocument();
    expect(screen.getByText('DF: 1o. > 2o.')).toBeInTheDocument();
    expect(screen.queryByText(/dupla falta/i)).not.toBeInTheDocument();
  });

  it('formata iniciais anonimizadas e cores semânticas dos badges', () => {
    expect(getWinnerInitials('Atleta #ABCDEF')).toBe('#ABCDEF');
    expect(badgeClass('green')).toContain('text-telemetry-volt');
    expect(badgeClass('red')).toContain('text-telemetry-error');
    expect(badgeClass('amber')).toContain('text-telemetry-orange');
  });
});
