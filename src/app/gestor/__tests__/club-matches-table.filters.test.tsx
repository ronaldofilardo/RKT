/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ClubMatchesTable } from '../club-matches-table';
import { makeMatch } from './clubMatchesTableTestKit';

jest.mock('@/contexts/FloatingSpectatorContext', () => ({
  useFloatingSpectatorOptional: jest.fn(() => null),
}));

describe('ClubMatchesTable — filtros, ordenação e permissões', () => {
  it('exibe nome do anotador designado quando presente', () => {
    const m = { ...makeMatch('m8', 'SCHEDULED'), assignedCoach: { id: 'c1', name: 'Treinador Roberto' } };
    render(<ClubMatchesTable matches={[m]} />);
    expect(screen.getByText('Treinador Roberto')).toBeInTheDocument();
  });

  it('exibe múltiplos anotadores designados quando presentes', () => {
    const m = {
      ...makeMatch('m-multi', 'SCHEDULED'),
      assignedCoaches: [
        { coach: { id: 'c1', name: 'Treinador Roberto' } },
        { coach: { id: 'c2', name: 'Treinadora Maria' } },
      ],
    };
    render(<ClubMatchesTable matches={[m]} />);
    expect(screen.getByText('Treinador Roberto')).toBeInTheDocument();
    expect(screen.getByText('Treinadora Maria')).toBeInTheDocument();
  });

  it('ordena por createdAt desc por padrão e por scheduledAt ao clicar na coluna Data', () => {
    const mOlder = { ...makeMatch('m-old', 'SCHEDULED'), createdAt: '2026-10-01T10:00:00Z', scheduledAt: '2026-11-10T10:00:00Z', player1: { id: 'p1', name: 'Primeiro' } };
    const mNewer = { ...makeMatch('m-new', 'SCHEDULED'), createdAt: '2026-10-05T10:00:00Z', scheduledAt: '2026-12-10T10:00:00Z', player1: { id: 'p3', name: 'Segundo' } };
    const mNoDate = { ...makeMatch('m-nodate', 'SCHEDULED'), createdAt: '2026-10-02T10:00:00Z', scheduledAt: null, player1: { id: 'p4', name: 'SemAgenda' } };
    render(<ClubMatchesTable matches={[mOlder, mNoDate, mNewer]} />);
    expect(screen.getByText('Sem data')).toBeInTheDocument();
    const rowsInitial = screen.getAllByRole('row');
    expect(rowsInitial[1]).toHaveTextContent('Segundo');
    expect(rowsInitial[2]).toHaveTextContent('SemAgenda');
    expect(rowsInitial[3]).toHaveTextContent('Primeiro');
    fireEvent.click(screen.getByLabelText('Ordenar por data'));
    const rowsAsc = screen.getAllByRole('row');
    expect(rowsAsc[1]).toHaveTextContent('Primeiro');
    expect(rowsAsc[2]).toHaveTextContent('Segundo');
    expect(rowsAsc[3]).toHaveTextContent('SemAgenda');
    fireEvent.click(screen.getByLabelText('Ordenar por data'));
    const rowsDesc = screen.getAllByRole('row');
    expect(rowsDesc[1]).toHaveTextContent('Segundo');
    expect(rowsDesc[2]).toHaveTextContent('Primeiro');
  });

  it('filtra partidas por nome de atleta (sem diferenciar maiúsculas ou acentos)', () => {
    const m1 = { ...makeMatch('m-1', 'SCHEDULED'), player1: { id: 'p1', name: 'João Silva' } };
    const m2 = { ...makeMatch('m-2', 'SCHEDULED'), player1: { id: 'p2', name: 'Maria Costa' } };
    render(<ClubMatchesTable matches={[m1, m2]} />);
    fireEvent.change(screen.getByLabelText('Filtrar partidas por nome de atleta'), { target: { value: 'joao' } });
    expect(screen.getByText(/João Silva/)).toBeInTheDocument();
    expect(screen.queryByText(/Maria Costa/)).toBeNull();
  });

  it('exibe botão de exclusão para gestor em partida do clube e oculta em partida externa', () => {
    const onDelete = jest.fn();
    const ownMatch = { ...makeMatch('m-own', 'SCHEDULED'), createdByUserId: 'gestor-1', isClubOwned: true };
    const clubMatch = { ...makeMatch('m-club', 'SCHEDULED'), createdByUserId: 'coach-1', isClubOwned: true };
    const extMatch = { ...makeMatch('m-ext', 'SCHEDULED'), createdByUserId: 'third-party', isClubOwned: false };
    const { rerender } = render(
      <ClubMatchesTable matches={[ownMatch]} currentUserId="gestor-1" currentUserRole="GESTOR" onDeleteMatch={onDelete} />
    );
    fireEvent.click(screen.getByTitle('Excluir partida'));
    expect(onDelete).toHaveBeenCalledWith(ownMatch);
    rerender(
      <ClubMatchesTable matches={[clubMatch]} currentUserId="gestor-1" currentUserRole="GESTOR" onDeleteMatch={onDelete} />
    );
    expect(screen.getByTitle('Excluir partida')).toBeInTheDocument();
    rerender(
      <ClubMatchesTable matches={[extMatch]} currentUserId="gestor-1" currentUserRole="GESTOR" onDeleteMatch={onDelete} />
    );
    expect(screen.queryByTitle('Excluir partida')).toBeNull();
  });

  it('exibe botão Indicar/Alterar para gestor mesmo em partida em andamento ou derivada', () => {
    const onAssign = jest.fn();
    const inProgressDerived = { ...makeMatch('m-derived', 'IN_PROGRESS'), sourceMatchId: 'tpl-1' };
    render(<ClubMatchesTable matches={[inProgressDerived]} currentUserId="gestor-1" currentUserRole="GESTOR" onAssignCoach={onAssign} />);
    const assignBtn = screen.getByRole('button', { name: 'Indicar' });
    expect(assignBtn).toBeInTheDocument();
    fireEvent.click(assignBtn);
    expect(onAssign).toHaveBeenCalledWith(inProgressDerived);
  });

  it('exibe botão Anotar e aciona onAnnotateMatch', () => {
    const onAnnotate = jest.fn();
    const m = makeMatch('m-annotate', 'SCHEDULED');
    render(<ClubMatchesTable matches={[m]} onAnnotateMatch={onAnnotate} />);
    const btn = screen.getByRole('button', { name: 'Anotar' });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onAnnotate).toHaveBeenCalledWith(m);
  });

  it('oculta botão Anotar em partidas finalizadas para gestor e demais usuários', () => {
    render(<ClubMatchesTable matches={[makeMatch('m-fin', 'FINISHED')]} currentUserId="u1" currentUserRole="GESTOR" onAnnotateMatch={jest.fn()} />);
    expect(screen.queryByRole('button', { name: 'Anotar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Continuar' })).toBeNull();
  });

  it('exibe botão Anotar para GESTOR em partida aberta mesmo sem ser o criador', () => {
    const onAnnotate = jest.fn();
    const otherCreator = { ...makeMatch('m-other', 'CREATED'), createdByUserId: 'u-other' };
    render(<ClubMatchesTable matches={[otherCreator]} currentUserId="u-gestor" currentUserRole="GESTOR" onAnnotateMatch={onAnnotate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Anotar' }));
    expect(onAnnotate).toHaveBeenCalledWith(otherCreator);
  });
});
