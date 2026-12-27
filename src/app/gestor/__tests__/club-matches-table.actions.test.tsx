/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ClubMatchesTable } from '../club-matches-table';
import { useFloatingSpectatorOptional } from '@/contexts/FloatingSpectatorContext';
import { makeMatch } from './clubMatchesTableTestKit';

jest.mock('@/contexts/FloatingSpectatorContext', () => ({
  useFloatingSpectatorOptional: jest.fn(),
}));

const mockedHook = useFloatingSpectatorOptional as jest.Mock;

describe('ClubMatchesTable — Ver Partida (exibição e ações)', () => {
  it('exibe coluna Placar e Formato abreviado (com rótulo completo no tooltip)', () => {
    mockedHook.mockReturnValue(null);
    const score = {
      sets: [
        { player1: 6, player2: 4, isTiebreak: false },
        { player1: 7, player2: 6, isTiebreak: true, tiebreakScore: { player1: 7, player2: 3 } },
      ],
    };
    render(<ClubMatchesTable matches={[makeMatch('m0', 'FINISHED', 'BEST_OF_3_NO_AD', score)]} />);
    expect(screen.getByText('Anotadores / Status')).toBeInTheDocument();
    expect(screen.getByText('· M3 No-Ad')).toHaveAttribute('title', 'Melhor de 3 sets "no ad"');
    expect(screen.getByText('[6/4 7/6(3)]')).toBeInTheDocument();
  });

  it('em andamento: abre o popup de acompanhamento (sem navegar)', () => {
    const open = jest.fn();
    mockedHook.mockReturnValue({ open });
    render(<ClubMatchesTable matches={[makeMatch('m1', 'IN_PROGRESS')]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ao vivo' }));
    expect(open).toHaveBeenCalledWith('m1', 'Ana × Bia');
    expect(screen.queryByRole('link', { name: 'Ao vivo' })).toBeNull();
  });

  it('agendada: oculta botões Ao vivo, Stats e Timeline', () => {
    mockedHook.mockReturnValue({ open: jest.fn() });
    render(<ClubMatchesTable matches={[makeMatch('m2', 'SCHEDULED')]} />);
    expect(screen.queryByRole('button', { name: 'Ao vivo' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ao vivo' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Stats' })).toBeNull();
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });

  it('finalizada: mantém o link Stats para o relatório', () => {
    mockedHook.mockReturnValue({ open: jest.fn() });
    render(<ClubMatchesTable matches={[makeMatch('m3', 'FINISHED')]} />);
    expect(screen.getByRole('link', { name: 'Stats' })).toHaveAttribute('href', '/match/m3/report');
  });

  it('sem provider: em andamento cai no link da tela de acompanhamento', () => {
    mockedHook.mockReturnValue(null);
    render(<ClubMatchesTable matches={[makeMatch('m4', 'IN_PROGRESS')]} />);
    expect(screen.getByRole('link', { name: 'Ao vivo' })).toHaveAttribute('href', '/matches/acompanhar/m4');
  });

  it('não exibe botão de timeline em partidas finalizadas', () => {
    mockedHook.mockReturnValue({ open: jest.fn() });
    render(<ClubMatchesTable matches={[makeMatch('m5', 'FINISHED')]} />);
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });

  it('não exibe botão de timeline em partidas em andamento com popup ativo', () => {
    const open = jest.fn();
    mockedHook.mockReturnValue({ open });
    render(<ClubMatchesTable matches={[makeMatch('m6', 'IN_PROGRESS')]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ao vivo' }));
    expect(open).toHaveBeenCalledWith('m6', 'Ana × Bia');
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });

  it('renderiza o botão "Nova Partida" e aciona onCreateMatch', () => {
    const onCreateMatch = jest.fn();
    render(<ClubMatchesTable matches={[]} onCreateMatch={onCreateMatch} />);
    const btn = screen.getByRole('button', { name: /Nova Partida/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onCreateMatch).toHaveBeenCalledTimes(1);
  });

  it('mantém "Carregar mais partidas" junto dos filtros, antes da listagem', () => {
    const onLoadMore = jest.fn();
    render(
      <ClubMatchesTable
        matches={[makeMatch('m-load-more', 'SCHEDULED')]}
        hasMore
        onLoadMore={onLoadMore}
        onCreateMatch={jest.fn()}
      />
    );
    const loadMore = screen.getByRole('button', { name: 'Carregar mais partidas' });
    const createMatch = screen.getByRole('button', { name: /Nova Partida/i });
    expect(createMatch.parentElement).toContainElement(loadMore);
    fireEvent.click(loadMore);
    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('renderiza o botão "Indicar" e aciona onAssignCoach', () => {
    const onAssignCoach = jest.fn();
    const m = makeMatch('m7', 'SCHEDULED');
    render(<ClubMatchesTable matches={[m]} onAssignCoach={onAssignCoach} />);
    const btn = screen.getByRole('button', { name: /Indicar/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onAssignCoach).toHaveBeenCalledWith(m);
  });
});
