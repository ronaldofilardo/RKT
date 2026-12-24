/** @jest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react';
import { HowPointEndedServeRow } from '../how-point-ended-serve-row';
import { PiqueConfirmDialog } from '../PiqueConfirmDialog';

describe('HowPointEndedServeRow — detailsDisabled', () => {
  it('desabilita apenas os checkboxes de ACE e DF mantendo botões ACE/OUT/NET ativos', () => {
    render(
      <HowPointEndedServeRow
        isAceSelected={false}
        firstServeErrorRegistered={false}
        disabled={false}
        detailsDisabled
        onSelectAce={jest.fn()}
        onSelectFault={jest.fn()}
        onAceDetailsToggle={jest.fn()}
        onDfDetailsToggle={jest.fn()}
      />,
    );
    expect(screen.getByRole('checkbox', { name: 'Detalhes do ACE' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'Detalhes da DF' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'ACE' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'OUT' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'NET' })).toBeEnabled();
  });
});

describe('PiqueConfirmDialog', () => {
  it('exibe aviso e dispara callbacks de confirmação e cancelamento', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();
    render(<PiqueConfirmDialog open onConfirm={onConfirm} onCancel={onCancel} />);
    expect(screen.getByText('Ativar Quique da bola?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Ativar Quique' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });
});
