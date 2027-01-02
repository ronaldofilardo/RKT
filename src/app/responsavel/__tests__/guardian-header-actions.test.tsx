/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { GuardianHeaderActions } from '../guardian-header-actions';

describe('GuardianHeaderActions', () => {
  it('renderiza apenas o CTA principal + Adicionar dependente', () => {
    const onAdd = jest.fn();
    render(<GuardianHeaderActions onAddDependent={onAdd} />);
    expect(screen.queryByRole('link', { name: 'Meus Atletas' })).toBeNull();
    expect(screen.queryByText(/Tour guiado/i)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '+ Adicionar dependente' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });
});
