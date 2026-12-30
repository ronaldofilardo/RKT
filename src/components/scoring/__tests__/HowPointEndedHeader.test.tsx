/** @jest-environment jsdom */
import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { HowPointEndedBar } from '../HowPointEndedBar';
import { HowPointEndedHeader } from '../how-point-ended-header';

describe('HowPointEndedHeader e indicador real de salvamento', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('exibe o título padrão quando não está processando', () => {
    render(<HowPointEndedHeader isProcessing={false} />);
    expect(screen.getByRole('heading', { name: 'Como terminou o ponto?' })).toBeInTheDocument();
    expect(screen.queryByTestId('point-processing-indicator')).toBeNull();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('exibe indicador indeterminado real e aria-busy quando isProcessing=true', () => {
    render(
      <HowPointEndedBar
        selected={null}
        firstServeErrorRegistered={false}
        disabled
        isProcessing
        onSelect={jest.fn()}
        onSelectFault={jest.fn()}
      />,
    );
    expect(screen.getByRole('region', { name: 'Como terminou o ponto' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('point-processing-indicator')).toHaveTextContent('Salvando ponto...');
    expect(screen.getByRole('status')).toHaveTextContent('Salvando ponto...');
    expect(screen.getByRole('button', { name: 'OUT' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'NET' })).toBeDisabled();
    expect(screen.getByText('1º saque').parentElement).toHaveClass('opacity-40');
  });

  it('muda texto para Aguardando servidor... após 4s reais sem resposta', () => {
    render(<HowPointEndedHeader isProcessing />);
    expect(screen.getByRole('status')).toHaveTextContent('Salvando ponto...');

    act(() => jest.advanceTimersByTime(4000));
    expect(screen.getByTestId('point-processing-indicator')).toHaveTextContent('Aguardando servidor...');
    expect(screen.getByRole('status')).toHaveTextContent('Aguardando servidor...');
  });

  it('retorna ao título e reseta estado lento quando isProcessing volta para false', () => {
    const { rerender } = render(<HowPointEndedHeader isProcessing />);
    act(() => jest.advanceTimersByTime(4000));
    expect(screen.getByRole('status')).toHaveTextContent('Aguardando servidor...');

    rerender(<HowPointEndedHeader isProcessing={false} />);
    expect(screen.getByRole('heading', { name: 'Como terminou o ponto?' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    rerender(<HowPointEndedHeader isProcessing />);
    expect(screen.getByRole('status')).toHaveTextContent('Salvando ponto...');
  });
});
