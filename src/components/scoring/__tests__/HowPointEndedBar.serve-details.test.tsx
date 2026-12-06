/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { HowPointEndedBar } from '@/components/scoring/HowPointEndedBar';

describe('HowPointEndedBar - checkboxes de detalhes do saque', () => {
  it('renderiza Detalhes do ACE e Detalhes da DF refletindo os props', () => {
    render(
      <HowPointEndedBar
        selected={null}
        firstServeErrorRegistered={false}
        aceDetailsEnabled={true}
        dfDetailsEnabled={false}
        onSelect={() => undefined}
        onSelectFault={() => undefined}
        onAceDetailsToggle={() => undefined}
        onDfDetailsToggle={() => undefined}
      />,
    );

    expect(screen.getByRole('checkbox', { name: 'Detalhes do ACE' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Detalhes da DF' })).not.toBeChecked();
  });

  it('dispara os toggles de ACE e DF ao clicar', () => {
    const onAceDetailsToggle = jest.fn();
    const onDfDetailsToggle = jest.fn();

    render(
      <HowPointEndedBar
        selected={null}
        firstServeErrorRegistered={false}
        onSelect={() => undefined}
        onSelectFault={() => undefined}
        onAceDetailsToggle={onAceDetailsToggle}
        onDfDetailsToggle={onDfDetailsToggle}
      />,
    );

    fireEvent.click(screen.getByRole('checkbox', { name: 'Detalhes do ACE' }));
    fireEvent.click(screen.getByRole('checkbox', { name: 'Detalhes da DF' }));

    expect(onAceDetailsToggle).toHaveBeenCalledTimes(1);
    expect(onDfDetailsToggle).toHaveBeenCalledTimes(1);
  });

  it('exibe "2º saque" quando erro de 1º saque já foi registrado', () => {
    render(
      <HowPointEndedBar
        selected={null}
        firstServeErrorRegistered={true}
        onSelect={() => undefined}
        onSelectFault={() => undefined}
      />,
    );

    expect(screen.getByText('2º saque')).toBeInTheDocument();
    expect(screen.queryByText('Dupla Falta')).not.toBeInTheDocument();
  });
});
