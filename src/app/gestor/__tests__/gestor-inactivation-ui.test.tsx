/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, within } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import { CoachesTable } from '../coaches-table';
import { AthletesTable } from '../athletes-table';
import type { AthleteItem, CoachItem } from '../types';

const inactiveCoach: CoachItem = {
  id: 'm-1',
  status: 'SUSPENDED',
  canInsertAthletes: true,
  user: {
    id: 'u-c1',
    name: 'Treinador Pausado',
    cpf: '11122233344',
    email: 'pausado@clube.com',
    createdAt: '2026-10-01T00:00:00Z',
    mustChangePassword: false,
  },
};

const inactiveAthlete: AthleteItem = {
  clubStatus: 'INACTIVE',
  player: {
    id: 'p-1',
    name: 'Atleta Pausado',
    cpf: '52998224725',
    email: null,
    birthDate: '2000-01-01T00:00:00Z',
    gender: 'MALE',
    dominance: 'RIGHT',
    user: null,
  },
};

describe('Gestor UI — filtro Ativos/Inativos/Todos e ações Inativar/Reativar', () => {
  it('renderiza filtro de situação e badge Inativo + botão Reativar em Treinadores', () => {
    const onFilter = jest.fn();
    render(
      <ToastProvider>
        <CoachesTable
          coaches={[inactiveCoach]}
          statusFilter="INACTIVE"
          onStatusFilterChange={onFilter}
          selectedIds={[]}
          onSelectChange={jest.fn()}
          onSelectAll={jest.fn()}
          onCreateCoach={jest.fn()}
        />
      </ToastProvider>,
    );

    expect(screen.getByText('Inativo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reativar' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Todos' }));
    expect(onFilter).toHaveBeenCalledWith('ALL');
  });

  it('renderiza filtro de situação, badge Inativo e botão Reativar em Atletas', () => {
    const onFilter = jest.fn();
    render(
      <ToastProvider>
        <AthletesTable
          athletes={[inactiveAthlete]}
          statusFilter="INACTIVE"
          onStatusFilterChange={onFilter}
          selectedIds={[]}
          onSelectChange={jest.fn()}
          onSelectAll={jest.fn()}
          onCreateAthlete={jest.fn()}
        />
      </ToastProvider>,
    );

    const table = within(screen.getByRole('table'));
    expect(table.getByText('Inativo')).toBeInTheDocument();
    expect(table.getByRole('button', { name: 'Reativar atleta Atleta Pausado' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ativos' }));
    expect(onFilter).toHaveBeenCalledWith('ACTIVE');
  });
});
