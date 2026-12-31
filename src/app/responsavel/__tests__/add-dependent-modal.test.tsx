/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AddDependentModal } from '../add-dependent-modal';

jest.mock('../guardian-actions.api', () => ({
  createGuardianDependent: jest.fn(),
}));

describe('AddDependentModal — parentesco 18+ e confirmação ao clicar fora', () => {
  it('troca opções de Parentesco e rótulos quando data de nascimento é maior de 18 anos', () => {
    render(<AddDependentModal open onClose={jest.fn()} onCreated={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/Data de nascimento/i), { target: { value: '2000-01-01' } });

    expect(screen.getByLabelText(/Nome completo do beneficiário/i)).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Cônjuge / Esposo(a)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Filho(a) maior de 18 anos' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Tutor Legal' })).toBeNull();
  });

  it('pede confirmação (DiscardConfirmDialog) ao clicar fora com dados preenchidos', () => {
    const onClose = jest.fn();
    render(<AddDependentModal open onClose={onClose} onCreated={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/Nome completo do menor/i), { target: { value: 'Maria Jordania' } });
    fireEvent.click(screen.getByRole('button', { name: 'Fechar janela' }));

    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Continuar preenchendo' }));
    expect(screen.queryByText('Descartar alterações?')).toBeNull();
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Fechar janela' }));
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
