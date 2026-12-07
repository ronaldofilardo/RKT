/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, within } from '@testing-library/react';
import { AthleteTable } from '../athlete-table';
import type { AthleteTableRowData } from '../athlete-table.types';

const athlete: AthleteTableRowData = {
  id: 'p-1',
  name: 'Juca Balas',
  nickname: 'jukinha',
  cpf: '53051173991',
  gender: 'MALE',
  birthDate: '2009-10-01',
  age: 17,
  rankings: { CBT: { position: 5, category: '17-18' } },
  status: 'ACTIVE',
};

const noop = () => {};

function renderTable(overrides: Partial<AthleteTableRowData> = {}, selectable = false) {
  render(
    <AthleteTable
      athletes={[{ ...athlete, ...overrides }]}
      actions={() => ({ onEdit: noop, onDelete: noop, onGenerateLink: noop, canDelete: true })}
      selectable={selectable}
      selectedIds={selectable ? ['p-1'] : []}
      onSelectChange={noop}
      onSelectAll={noop}
    />,
  );
  return within(screen.getByRole('table'));
}

describe('AthleteTable — 7 colunas padrão (gestor e treinador)', () => {
  it('renderiza as 7 colunas na ordem acordada', () => {
    const table = renderTable();
    const headers = Array.from(table.getAllByRole('columnheader')).map((th) => th.textContent);

    expect(headers).toEqual(['Nome', 'CPF', 'Perfil', 'Datas', 'Rankings', 'Status', 'Ações']);
  });

  it('exibe a procedência na coluna Nome quando informada (A0.12 Fase 7)', () => {
    const table = renderTable({ origin: 'Pinheiros - SP' });
    const headers = Array.from(table.getAllByRole('columnheader')).map((th) => th.textContent);

    expect(headers).toEqual(['Nome', 'CPF', 'Perfil', 'Datas', 'Rankings', 'Status', 'Ações']);
    expect(table.getByText('Pinheiros - SP')).toBeInTheDocument();
  });

  it('não rende a coluna de seleção quando não é selecionável', () => {
    const table = renderTable();
    expect(table.queryByRole('checkbox')).not.toBeInTheDocument();
  });

  it('renderiza a coluna de seleção quando é selecionável', () => {
    const table = renderTable({}, true);
    expect(table.getByRole('checkbox', { name: 'Selecionar todos' })).toBeInTheDocument();
    expect(table.getByRole('checkbox', { name: 'Selecionar Juca Balas' })).toBeChecked();
  });

  it('renderiza as ações Link, Editar e Excluir', () => {
    const table = renderTable();

    expect(table.getByRole('button', { name: /Link de acesso de/ })).toBeInTheDocument();
    expect(table.getByRole('button', { name: 'Editar' })).toBeInTheDocument();
    expect(table.getByRole('button', { name: /Excluir atleta/ })).toBeInTheDocument();
  });

  it('aplica o padrão de cores por coluna (nickname, nascimento, perfil e rankings)', () => {
    const table = renderTable();

    const nickname = table.getByText('@jukinha');
    expect(nickname.className).toContain('text-telemetry-volt');

    const birthDate = table.getByText('01/10/2009');
    expect(birthDate.className).toContain('text-telemetry-text-primary');

    expect(table.getByText('Masculino · 17 anos')).toBeInTheDocument();
    expect(table.getByText('CBT #5 (17-18)')).toBeInTheDocument();
    expect(table.getByText('Ativo')).toBeInTheDocument();
  });

  it('renderiza os rótulos Nasc. e Cad. na coluna Datas e mascara o CPF', () => {
    const table = renderTable({ createdAt: '2026-11-17T10:00:00Z' });
    expect(table.getByText('***.***.739-91')).toBeInTheDocument();
    expect(table.getByText('Nasc.')).toBeInTheDocument();
    expect(table.getByText('01/10/2009')).toBeInTheDocument();
    expect(table.getByText('Cad.')).toBeInTheDocument();
    expect(table.getByText('17/11/2026')).toBeInTheDocument();
  });
});
