/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { AthletesTable } from '../athletes-table';
import type { AthleteItem } from '../types';

jest.mock('@/components/Toast', () => ({ useToast: () => ({ toast: jest.fn() }) }));

function makeAthlete(id: string, name: string, nickname: string | null, city: string | null, state: string | null, rankings: Record<string, unknown> | null): AthleteItem {
  return {
    clubStatus: 'ACTIVE',
    player: {
      id, name, nickname, cpf: '12345678901', email: null, birthDate: '1995-01-01', age: 31,
      gender: 'MALE', dominance: 'RIGHT', backhand: 'TWO_HANDED', city, state, rankings, user: null,
    },
  };
}

const sampleAthletes: AthleteItem[] = [
  makeAthlete('a-1', 'Carlos Alcaraz', 'carlitos', 'São Paulo', 'SP', { cbt: { position: 1 } }),
  makeAthlete('a-2', 'Bia Haddad', 'biah', 'Curitiba', 'PR', null),
  makeAthlete('a-3', 'João Fonseca', null, null, null, { itf: { position: 2 } }),
];

function renderTable(overrides: Partial<React.ComponentProps<typeof AthletesTable>> = {}) {
  const onSelectAll = jest.fn();
  render(
    <AthletesTable
      athletes={sampleAthletes}
      selectedIds={[]}
      onSelectChange={jest.fn()}
      onSelectAll={onSelectAll}
      onCreateAthlete={jest.fn()}
      {...overrides}
    />,
  );
  return { onSelectAll };
}

describe('AthletesTable — filtros de Meus atletas', () => {
  it('exibe busca, localidade e rankings sem select de afiliação e usa ids únicos', () => {
    renderTable();
    const search = screen.getByLabelText('Buscar atleta');
    expect(search).toHaveAttribute('id', 'my-athletes-filter-search');
    expect(screen.getByRole('combobox', { name: /localidade/i })).toHaveAttribute('id', 'my-athletes-filter-localidade');
    expect(screen.getByRole('combobox', { name: /rankings/i })).toHaveAttribute('id', 'my-athletes-filter-rankings');
    expect(screen.queryByRole('combobox', { name: /afiliação/i })).not.toBeInTheDocument();
  });

  it('filtra por busca, localidade e ranking e mantém barra visível no empty state', () => {
    renderTable();
    fireEvent.change(screen.getByLabelText('Buscar atleta'), { target: { value: 'carlitos' } });
    expect(screen.getByText('Carlos Alcaraz')).toBeInTheDocument();
    expect(screen.queryByText('Bia Haddad')).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Buscar atleta'), { target: { value: 'inexistente' } });
    expect(screen.getByText('Nenhum atleta encontrado.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /limpar filtros/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /limpar filtros/i }));
    fireEvent.change(screen.getByRole('combobox', { name: /localidade/i }), { target: { value: 'STATE:PR' } });
    expect(screen.getByText('Bia Haddad')).toBeInTheDocument();
    expect(screen.queryByText('Carlos Alcaraz')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /limpar filtros/i }));
    fireEvent.change(screen.getByRole('combobox', { name: /rankings/i }), { target: { value: 'ORG:ITF' } });
    expect(screen.getByText('João Fonseca')).toBeInTheDocument();
    expect(screen.queryByText('Bia Haddad')).not.toBeInTheDocument();
  });

  it('repassa apenas os IDs visíveis ao acionar selecionar todos com filtro ativo', () => {
    const { onSelectAll } = renderTable();
    fireEvent.change(screen.getByRole('combobox', { name: /localidade/i }), { target: { value: 'STATE:SP' } });
    const checkboxes = screen.getAllByRole('checkbox');
    fireEvent.click(checkboxes[0]);
    expect(onSelectAll).toHaveBeenCalledWith(true, ['a-1']);
  });

  it('oculta a barra de filtros na aba Desvinculados (ENDED)', () => {
    renderTable({ statusFilter: 'ENDED' });
    expect(screen.queryByLabelText('Buscar atleta')).not.toBeInTheDocument();
  });

  it('exibe LoadMoreButton quando hasMore=true e dispara onLoadMore', () => {
    const onLoadMore = jest.fn();
    renderTable({ hasMore: true, loadingMore: false, onLoadMore });
    fireEvent.click(screen.getByRole('button', { name: 'Carregar mais atletas' }));
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('alinha busca, localidade e rankings na mesma linha flex', () => {
    renderTable();
    const searchRow = screen.getByLabelText('Buscar atleta').parentElement?.parentElement;
    const locationRow = screen.getByRole('combobox', { name: /localidade/i }).parentElement?.parentElement;
    const rankingRow = screen.getByRole('combobox', { name: /rankings/i }).parentElement?.parentElement;
    expect(searchRow).toBe(locationRow);
    expect(searchRow).toBe(rankingRow);
    expect(searchRow).toHaveClass('flex', 'flex-wrap', 'items-center');
  });
});
