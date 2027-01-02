/**
 * @jest-environment jsdom
 */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ActionSecondaryControls } from '@/components/scoring/action-bar-secondary-controls';

describe('ActionSecondaryControls — botão Timeline no footer de /scoring', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('dispara onTimeline ao clicar quando canOpenTimeline=true e exibe tooltip no hover', () => {
    jest.useFakeTimers();
    const onTimeline = jest.fn();
    render(
      <ActionSecondaryControls
        canEdit
        serveStep="none"
        commentDisabled={false}
        onEditScore={jest.fn()}
        onTimeline={onTimeline}
        canOpenTimeline
        timelineTooltip="Ver timeline da partida"
      />,
    );

    fireEvent.click(screen.getByTestId('more-actions-button'));
    const btn = screen.getByTestId('timeline-button');
    expect(btn).toBeEnabled();
    fireEvent.mouseEnter(btn);
    act(() => { jest.advanceTimersByTime(800); });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Ver timeline da partida');

    fireEvent.click(btn);
    expect(onTimeline).toHaveBeenCalledTimes(1);
  });

  it('fica desabilitado com tooltip explicativo quando canOpenTimeline=false', () => {
    jest.useFakeTimers();
    const onTimeline = jest.fn();
    render(
      <ActionSecondaryControls
        canEdit
        serveStep="none"
        commentDisabled={false}
        onEditScore={jest.fn()}
        onTimeline={onTimeline}
        canOpenTimeline={false}
        timelineTooltip="Registre ao menos um ponto para ver a timeline"
      />,
    );

    fireEvent.click(screen.getByTestId('more-actions-button'));
    const btn = screen.getByTestId('timeline-button');
    expect(btn).toBeDisabled();
    fireEvent.mouseEnter(btn);
    act(() => { jest.advanceTimersByTime(800); });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Registre ao menos um ponto para ver a timeline');

    fireEvent.click(btn);
    expect(onTimeline).not.toHaveBeenCalled();
  });
});
