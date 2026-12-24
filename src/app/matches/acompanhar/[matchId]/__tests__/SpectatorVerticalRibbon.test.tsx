/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { SpectatorPoint } from '@/core/spectate';
import { SpectatorTimeline } from '../SpectatorTimeline';
import { computePointStreak, resolveSpectatorBeadLabel } from '../spectator-ribbon.logic';

function pt(overrides: Partial<SpectatorPoint>): SpectatorPoint {
  return {
    id: 'p1', seq: 1, setNumber: 1, gameNumber: 1, scoreAfter: '0-15',
    winnerSide: 'side1', serverSide: 'side2', type: 'WINNER',
    details: null, isBreakPoint: false, receivedLate: false,
    ...overrides,
  };
}

describe('SpectatorVerticalRibbon — fita vertical ponto a ponto', () => {
  it('abre na fita vertical, mostra Game só no último ponto do game e inspeciona ao tocar', () => {
    const points = [
      pt({ id: 'p1', seq: 1, gameNumber: 1, scoreAfter: '0-15', winnerSide: 'side2', type: 'UNFORCED_ERROR' }),
      pt({ id: 'p2', seq: 2, gameNumber: 1, scoreAfter: '15-15', winnerSide: 'side1', type: 'DOUBLE_FAULT' }),
      pt({ id: 'p3', seq: 3, gameNumber: 1, scoreAfter: '30-15', winnerSide: 'side1', type: 'ACE' }),
    ];
    render(<SpectatorTimeline points={points} side1Label="Lucas Pereira" side2Label="João Silva" />);

    expect(screen.getByLabelText('Fita vertical ponto a ponto')).toBeInTheDocument();
    expect(screen.getByText('G1 · 30-15')).toBeInTheDocument();
    expect(screen.queryByText('G1 · 15-15')).not.toBeInTheDocument();
    expect(screen.getByTestId('ribbon-inspect-panel')).toHaveTextContent('Ponto #3');
    expect(screen.getByTestId('ribbon-inspect-panel')).toHaveTextContent('2º seguido');

    fireEvent.click(screen.getByRole('button', { name: 'Ponto 2: L.P.' }));
    expect(screen.getByTestId('ribbon-inspect-panel')).toHaveTextContent('Ponto #2');
    expect(screen.getByTestId('ribbon-inspect-panel')).toHaveTextContent('DF: 1o. > 2o.');
  });

  it('resolve símbolos compactos e streak corretamente', () => {
    expect(resolveSpectatorBeadLabel('ACE')).toBe('A');
    expect(resolveSpectatorBeadLabel('WINNER')).toBe('W');
    expect(resolveSpectatorBeadLabel('DOUBLE_FAULT')).toBe('DF');
    expect(resolveSpectatorBeadLabel('FORCED_ERROR')).toBe('EF');
    expect(resolveSpectatorBeadLabel('UNFORCED_ERROR')).toBe('ENF');
    const seq = [pt({ seq: 1, winnerSide: 'side1' }), pt({ seq: 2, winnerSide: 'side1' }), pt({ seq: 3, winnerSide: 'side2' })];
    expect(computePointStreak(seq, 2)).toBe(2);
    expect(computePointStreak(seq, 3)).toBe(1);
  });
});
