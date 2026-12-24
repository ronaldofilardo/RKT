/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import type { SpectatorPoint } from '@/core/spectate';
import { getSpectatorChipTooltip } from '../spectator-chip-tooltip.logic';
import { SpectatorLegendToggle } from '../SpectatorLegendToggle';
import { SpectatorTimelineRow } from '../SpectatorTimelineRow';

const samplePoint: SpectatorPoint = {
  id: 'p1',
  seq: 1,
  setNumber: 1,
  gameNumber: 1,
  scoreAfter: '15-0',
  winnerSide: 'side1',
  serverSide: 'side1',
  type: 'UNFORCED_ERROR',
  details: { tipo: 'erro_nao_forcado', golpe: 'bh', direcao: 'cruzada' },
  isBreakPoint: false,
  receivedLate: false,
};

describe('getSpectatorChipTooltip & dicas opcionais', () => {
  it('resolve siglas comuns e padrões de ACE/DF', () => {
    expect(getSpectatorChipTooltip('ENF')).toBe('Erro não forçado');
    expect(getSpectatorChipTooltip('EF')).toBe('Erro forçado');
    expect(getSpectatorChipTooltip('W')).toBe('Winner');
    expect(getSpectatorChipTooltip('A')).toBe('Ace');
    expect(getSpectatorChipTooltip('DF')).toBe('Dupla falta');
    expect(getSpectatorChipTooltip('FQ')).toBe('Fundo de quadra');
    expect(getSpectatorChipTooltip('BH')).toBe('Backhand');
    expect(getSpectatorChipTooltip('X')).toBe('Cruzada');
    expect(getSpectatorChipTooltip('5-8')).toBe('Rally médio (5 a 8 trocas)');
    expect(getSpectatorChipTooltip('1º ACE')).toBe('Ace no 1º saque');
    expect(getSpectatorChipTooltip('2º ACE')).toBe('Ace no 2º saque');
    expect(getSpectatorChipTooltip('DF: 1o. > 2o.')).toBe('Dupla falta (1º e 2º saque)');
    expect(getSpectatorChipTooltip('DESCONHECIDA')).toBe('');
  });

  it('SpectatorLegendToggle alterna aria-checked e chama onToggle', () => {
    const onToggle = jest.fn();
    render(<SpectatorLegendToggle isActive={true} onToggle={onToggle} />);
    const sw = screen.getByRole('switch', { name: 'Alternar dicas nas siglas' });
    expect(sw).toHaveAttribute('aria-checked', 'true');
    fireEvent.click(sw);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('mostra tooltip ao passar o mouse quando ativo e oculta quando desativado', () => {
    const { rerender } = render(
      <SpectatorTimelineRow point={samplePoint} showGame={true} showLegendTooltips={true} />,
    );
    const chip = screen.getByText('ENF');
    fireEvent.mouseEnter(chip);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Erro não forçado');
    fireEvent.mouseLeave(chip);

    rerender(
      <SpectatorTimelineRow point={samplePoint} showGame={true} showLegendTooltips={false} />,
    );
    fireEvent.mouseEnter(screen.getByText('ENF'));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });
});
