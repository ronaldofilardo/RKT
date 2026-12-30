/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { GuardianHeaderActions } from '../guardian-header-actions';

jest.mock('@/components/tour/tour-replay-button', () => ({
  TourReplayButton: () => <span data-testid="tour-replay" />,
}));

describe('GuardianHeaderActions', () => {
  it('exibe atalho Meus Atletas para /responsavel/atletas quando operacional', () => {
    const onAdd = jest.fn();
    render(<GuardianHeaderActions canOperate onAddDependent={onAdd} />);
    const link = screen.getByRole('link', { name: 'Meus Atletas' });
    expect(link).toHaveAttribute('href', '/responsavel/atletas');
    fireEvent.click(screen.getByRole('button', { name: '+ Adicionar dependente' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('oculta Meus Atletas para Conta Básica (canOperate=false)', () => {
    render(<GuardianHeaderActions canOperate={false} onAddDependent={jest.fn()} />);
    expect(screen.queryByRole('link', { name: 'Meus Atletas' })).toBeNull();
    expect(screen.getByRole('button', { name: '+ Adicionar dependente' })).toBeInTheDocument();
  });
});
