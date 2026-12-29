/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import { ClubesSection } from '../clubes-section';
import type { TrainingCenter, CtStatusFilter } from '../types';

function makeCt(overrides: Partial<TrainingCenter> = {}): TrainingCenter {
  return {
    id: 'ct1', name: 'Clube Padrão', slug: 'clube-padrao', status: 'ACTIVE',
    cnpj: '84967753800121', legalName: 'Razão Social LTDA', phone: null, email: null,
    address: null, legalRepName: null, legalRepCpf: null, legalRepEmail: null, legalRepPhone: null,
    ...overrides,
  };
}

const active = makeCt({ id: 'ct-a', name: 'Clube Ativo', status: 'ACTIVE' });
const suspended = makeCt({ id: 'ct-s', name: 'Clube Suspenso', status: 'SUSPENDED' });

const onSuspend = jest.fn();
const onReactivate = jest.fn();
const onEditClub = jest.fn();
const onFilterChange = jest.fn();

function renderSection(clubs: TrainingCenter[], filter: CtStatusFilter = 'ALL') {
  return render(
    <ToastProvider>
      <ClubesSection
        clubs={clubs} filter={filter} onFilterChange={onFilterChange}
        onSuspend={onSuspend} onReactivate={onReactivate} onEditClub={onEditClub}
        onConfirmClosure={jest.fn()} onRejectClosure={jest.fn()}
      />
    </ToastProvider>,
  );
}

describe('ClubesSection (aba Academias em cards clicáveis)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exibe cabeçalho, subtítulo e chips de filtro de status', () => {
    renderSection([]);
    expect(screen.getByText('Gestão de Academias')).toBeInTheDocument();
    expect(screen.getByText('Clique em uma academia para ver seus gestores e atletas vinculados')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ativos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bloqueados' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todos' })).toBeInTheDocument();
  });

  it('destaca o chip do filtro ativo e filtra clubes pelo status selecionado', () => {
    renderSection([active, suspended], 'ACTIVE');
    expect(screen.getByRole('button', { name: 'Ativos' }).className).toContain('bg-telemetry-blue/10');
    expect(screen.getByText('Clube Ativo')).toBeInTheDocument();
    expect(screen.queryByText('Clube Suspenso')).not.toBeInTheDocument();
  });

  it('exibe badges de status e ações adequadas em cada card de academia', () => {
    renderSection([active, suspended], 'ALL');
    expect(screen.getByText('Ativo')).toBeInTheDocument();
    expect(screen.getByText('Bloqueado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bloquear' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Desbloquear' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Editar' })).toHaveLength(2);
  });

  it('dispara os callbacks com o id/objeto do clube sem abrir o drawer', () => {
    renderSection([active, suspended], 'ALL');
    fireEvent.click(screen.getByRole('button', { name: 'Bloquear' }));
    fireEvent.click(screen.getByRole('button', { name: 'Desbloquear' }));
    fireEvent.click(screen.getAllByRole('button', { name: 'Editar' })[0]);

    expect(onSuspend).toHaveBeenCalledWith('ct-a');
    expect(onReactivate).toHaveBeenCalledWith('ct-s');
    expect(onEditClub).toHaveBeenCalledWith(expect.objectContaining({ id: 'ct-a' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('exibe "-" quando CNPJ e razão social estão ausentes e estado vazio sem clubes', () => {
    const first = renderSection([makeCt({ cnpj: null, legalName: null })], 'ALL');
    expect(screen.getAllByText('-').length).toBeGreaterThanOrEqual(2);
    first.unmount();

    renderSection([], 'ACTIVE');
    expect(screen.getByText('Nenhum clube encontrado nesta categoria.')).toBeInTheDocument();
  });
});
