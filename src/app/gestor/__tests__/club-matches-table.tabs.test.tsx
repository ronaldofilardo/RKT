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

describe('ClubMatchesTable — duplas, sub-abas e edição', () => {
  it('partida de duplas: exibe badge Duplas e nomes dos parceiros nos dois lados', () => {
    const open = jest.fn();
    mockedHook.mockReturnValue({ open });
    const doublesMatch = {
      ...makeMatch('m-doubles', 'IN_PROGRESS'),
      matchType: 'DOUBLES' as const,
      player1: { id: 'p1', name: 'Cloe Grapeggia', club: 'Eco Tênis Clube' },
      player1Partner: { id: 'p1p', name: 'Laura Silva', club: 'Eco Tênis Clube' },
      player2: { id: 'p2', name: 'Valentina Moletta', club: 'Eco Tênis Clube' },
      player2Partner: { id: 'p2p', name: 'Julia Santos', club: 'Clube Curitibano' },
    };
    render(<ClubMatchesTable matches={[doublesMatch]} />);
    expect(screen.getByText('Duplas')).toBeInTheDocument();
    expect(screen.getByText('Cloe Grapeggia')).toBeInTheDocument();
    expect(screen.getByText('Laura Silva')).toBeInTheDocument();
    expect(screen.getByText('Valentina Moletta')).toBeInTheDocument();
    expect(screen.getByText('Julia Santos')).toBeInTheDocument();
    expect(screen.getAllByLabelText('Eco Tênis Clube').length).toBeGreaterThanOrEqual(3);
    expect(screen.getByLabelText('Clube Curitibano')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ao vivo' }));
    expect(open).toHaveBeenCalledWith('m-doubles', '[Duplas] Cloe Grapeggia / Laura Silva × Valentina Moletta / Julia Santos');
  });

  it('sub-abas internas: alterna entre "Meu clube" e "Outros" exibindo tabelas e badges corretos', () => {
    const clubMatch = makeMatch('m-club', 'SCHEDULED');
    const externalMatch = {
      ...makeMatch('m-ext', 'SCHEDULED'),
      player1: { id: 'p-ext1', name: 'Atleta Visitante', club: 'Outro CT' },
      player2: { id: 'p-ext2', name: 'Atleta da Casa', club: 'Eco Tênis Clube' },
    };
    render(<ClubMatchesTable matches={[clubMatch]} externalMatches={[externalMatch]} />);
    const myClubTab = screen.getByRole('tab', { name: /Meu clube/i });
    const othersTab = screen.getByRole('tab', { name: /Outros/i });
    expect(myClubTab).toHaveAttribute('aria-selected', 'true');
    expect(othersTab).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByText('Ana')).toBeInTheDocument();
    expect(screen.queryByText('Atleta Visitante')).not.toBeInTheDocument();
    fireEvent.click(othersTab);
    expect(myClubTab).toHaveAttribute('aria-selected', 'false');
    expect(othersTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Atleta Visitante')).toBeInTheDocument();
    expect(screen.queryByText('Ana')).not.toBeInTheDocument();
    fireEvent.click(myClubTab);
    expect(myClubTab).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Ana')).toBeInTheDocument();
  });

  it('sub-aba "Outros": exibe empty state amigável quando externalMatches for vazio', () => {
    render(<ClubMatchesTable matches={[makeMatch('m-c1', 'SCHEDULED')]} externalMatches={[]} />);
    fireEvent.click(screen.getByRole('tab', { name: /Outros/i }));
    expect(screen.getByText(/Nenhuma partida agendada por outros clubes ou treinadores externos/i)).toBeInTheDocument();
  });

  it('renderiza o botão "Info." e aciona onEditMatchInfo ao clicar', () => {
    const onEditMatchInfo = jest.fn();
    render(<ClubMatchesTable matches={[makeMatch('m-edit-info', 'SCHEDULED')]} onEditMatchInfo={onEditMatchInfo} />);
    const btn = screen.getByRole('button', { name: /Editar informações da partida/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onEditMatchInfo).toHaveBeenCalledTimes(1);
    expect(onEditMatchInfo).toHaveBeenCalledWith(expect.objectContaining({ id: 'm-edit-info' }));
  });

  it('renderiza o botão "Info." também na aba "Outros" e aciona onEditMatchInfo', () => {
    const onEditMatchInfo = jest.fn();
    render(<ClubMatchesTable matches={[]} externalMatches={[makeMatch('m-ext-info', 'SCHEDULED')]} onEditMatchInfo={onEditMatchInfo} />);
    fireEvent.click(screen.getByRole('tab', { name: /Outros/i }));
    const btn = screen.getByRole('button', { name: /Editar informações da partida/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onEditMatchInfo).toHaveBeenCalledWith(expect.objectContaining({ id: 'm-ext-info' }));
  });

  it('exibe botão Finalizar para gestor/criador em partida aberta e aciona onFinishMatch no alvo raiz', () => {
    const onFinishMatch = jest.fn();
    const tpl = { ...makeMatch('tpl-1', 'SCHEDULED'), createdByUserId: 'gestor-1', isTemplate: true };
    const derived = { ...makeMatch('m-drv', 'IN_PROGRESS'), createdByUserId: 'coach-1', sourceMatchId: 'tpl-1' };
    render(
      <ClubMatchesTable matches={[tpl, derived]} currentUserId="gestor-1" currentUserRole="GESTOR" onFinishMatch={onFinishMatch} />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Finalizar' }));
    expect(onFinishMatch).toHaveBeenCalledWith(tpl);
  });
});
