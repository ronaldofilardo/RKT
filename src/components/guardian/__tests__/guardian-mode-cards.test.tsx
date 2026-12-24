/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { GuardianModeCards } from '../guardian-mode-cards';

describe('GuardianModeCards', () => {
  it('renderiza as três opções Conta Básica, Responsável Pro e Família', () => {
    const onChange = jest.fn();
    render(<GuardianModeCards value="BASIC" onChange={onChange} />);

    expect(screen.getByText(/Conta Básica/)).toBeInTheDocument();
    expect(screen.getByText(/Responsável Pro/)).toBeInTheDocument();
    expect(screen.getByText(/Família/)).toBeInTheDocument();
    expect(screen.getByText('3 partidas grátis')).toBeInTheDocument();
    expect(screen.getByText(/R\$ 19,99\/mês/)).toBeInTheDocument();
    expect(screen.getByText(/R\$ 29,99\/mês/)).toBeInTheDocument();
  });

  it('notifica onChange ao selecionar Responsável Pro ou Família', () => {
    const onChange = jest.fn();
    render(<GuardianModeCards value="BASIC" onChange={onChange} />);

    fireEvent.click(screen.getByLabelText(/Responsável Pro/));
    expect(onChange).toHaveBeenCalledWith('RESPONSAVEL_PRO');

    fireEvent.click(screen.getByLabelText(/Família/));
    expect(onChange).toHaveBeenCalledWith('FAMILY');
  });
});
