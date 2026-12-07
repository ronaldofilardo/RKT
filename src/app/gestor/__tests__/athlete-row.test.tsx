/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { AthleteTable } from '@/components/athlete/athlete-table';
import { toAthleteTableRow } from '../athlete-row-data';
import type { AthleteItem } from '../types';

function makeAthlete(overrides: Partial<AthleteItem['player']> = {}): AthleteItem {
  return {
    player: {
      id: 'p-1',
      name: 'Atleta',
      cpf: '52998224725',
      email: null,
      birthDate: '1990-07-04T00:00:00.000Z',
      gender: 'MASCULINO',
      dominance: 'DESTRO',
      user: null,
      ...overrides,
    },
  };
}

const noop = () => {};

function renderRow(item: AthleteItem, onGenerateLink = noop) {
  render(
    <AthleteTable
      athletes={[toAthleteTableRow(item)]}
      actions={() => ({
        onEdit: noop,
        onDelete: noop,
        onGenerateLink,
        canDelete: true,
        hasAccount: Boolean(item.player.user),
      })}
    />,
  );
  return within(screen.getByRole('table'));
}

describe('AthleteTable (gestor) - status e ação de senha', () => {
  it('mostra "Sem conta" e o título de criação de conta quando o atleta não tem User', () => {
    const table = renderRow(makeAthlete());

    expect(table.getByText('Sem conta')).toBeInTheDocument();
    expect(table.getByRole('button', { name: /Link de acesso de/ })).toHaveAttribute(
      'title',
      'Criar conta de acesso e gerar link de senha',
    );
  });

  it('mostra "Senha pendente" quando o atleta tem conta com senha provisória', () => {
    const table = renderRow(
      makeAthlete({
        user: { id: 'u-1', name: 'Atleta', cpf: '52998224725', email: 'a@b.com', mustChangePassword: true },
      }),
    );

    expect(table.getByText('Senha pendente')).toBeInTheDocument();
    expect(table.getByRole('button', { name: /Link de acesso de/ })).toHaveAttribute(
      'title',
      'Gerar link de redefinição de senha',
    );
  });

  it('mostra "Ativo" quando o atleta tem conta sem senha pendente', () => {
    const table = renderRow(
      makeAthlete({
        user: { id: 'u-1', name: 'Atleta', cpf: '52998224725', email: 'a@b.com', mustChangePassword: false },
      }),
    );

    expect(table.getByText('Ativo')).toBeInTheDocument();
  });

  it('dispara onGenerateLink ao clicar em "Link" (inclusive sem conta)', () => {
    const onGenerateLink = jest.fn();
    const table = renderRow(makeAthlete(), onGenerateLink);

    fireEvent.click(table.getByRole('button', { name: /Link de acesso de/ }));
    expect(onGenerateLink).toHaveBeenCalledTimes(1);
  });

  it('exibe o nickname formatado com @ quando presente', () => {
    const table = renderRow(makeAthlete({ nickname: 'joaosilva' }));
    expect(table.getByText('@joaosilva')).toBeInTheDocument();
  });

  it('exibe hífen quando não possui nickname ou rankings', () => {
    const table = renderRow(makeAthlete({ nickname: null }));
    expect(table.getAllByText('-').length).toBeGreaterThan(0);
  });

  it('exibe a coluna de rankings com os rótulos formatados', () => {
    const table = renderRow(makeAthlete({ rankings: { CBT: { position: 5, category: '17-18' } } }));
    expect(table.getByText('CBT #5 (17-18)')).toBeInTheDocument();
  });

  it('mascara o CPF exibido na coluna da listagem', () => {
    const table = renderRow(makeAthlete({ cpf: '52998224725' }));
    expect(table.getByText('***.***.247-25')).toBeInTheDocument();
  });

  it('exibe o botão Excluir quando a linha permite remoção', () => {
    const table = renderRow(makeAthlete());
    expect(table.getByRole('button', { name: /Excluir atleta/ })).toBeInTheDocument();
  });
});
