/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { EditScoreModal } from '../EditScoreModal';

describe('EditScoreModal Characterization', () => {
  const defaultProps = {
    isOpen: true,
    matchFormat: 'BEST_OF_3' as const,
    playerNames: { p1: 'Roger Federer', p2: 'Rafael Nadal' },
    currentSets: { player1: 0, player2: 0 },
    currentServer: 'player1' as const,
    onConfirm: jest.fn(),
    onCancel: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('não renderiza conteúdo quando isOpen é false', () => {
    const { container } = render(<EditScoreModal {...defaultProps} isOpen={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('renderiza diálogo acessível com formato, sem Motivo da correção e com Set antes do Sacador', () => {
    render(<EditScoreModal {...defaultProps} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('heading', { level: 2, name: /Editar Placar/i })).toBeInTheDocument();
    expect(screen.getByText(/Modo de jogo:/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Roger Federer/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Rafael Nadal/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Motivo da correção/i)).not.toBeInTheDocument();

    const setHeading = screen.getByText('Set 1');
    const serverHeading = screen.getByText('Sacador do game atual');
    expect(setHeading.compareDocumentPosition(serverHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('omite a barra de placar agregado em sets durante partida em andamento e exibe selo ao vencer', () => {
    const ongoing = {
      ...defaultProps,
      matchFormat: 'BEST_OF_5' as const,
      completedSets: [
        { games: { player1: 6, player2: 2 }, winner: 'player1' as const },
        { games: { player1: 1, player2: 6 }, winner: 'player2' as const },
      ],
    };
    const { rerender } = render(<EditScoreModal {...ongoing} />);
    expect(screen.queryByText('1 — 1')).not.toBeInTheDocument();
    expect(screen.queryByText(/venceu a partida/i)).not.toBeInTheDocument();

    rerender(
      <EditScoreModal
        {...defaultProps}
        completedSets={[
          { games: { player1: 6, player2: 2 }, winner: 'player1' as const },
          { games: { player1: 6, player2: 3 }, winner: 'player1' as const },
        ]}
      />
    );
    expect(screen.getByText(/Roger Federer venceu a partida/i)).toBeInTheDocument();
  });

  it('exibe até 4 sets completados em grid e o Set 5 em andamento em Melhor de 5', () => {
    render(
      <EditScoreModal
        {...defaultProps}
        matchFormat="BEST_OF_5"
        completedSets={[
          { games: { player1: 6, player2: 2 }, winner: 'player1' },
          { games: { player1: 4, player2: 6 }, winner: 'player2' },
          { games: { player1: 6, player2: 3 }, winner: 'player1' },
          { games: { player1: 3, player2: 6 }, winner: 'player2' },
        ]}
      />
    );

    expect(screen.getByText('Sets Completados')).toBeInTheDocument();
    expect(screen.getByText('Set 1')).toBeInTheDocument();
    expect(screen.getByText('Set 2')).toBeInTheDocument();
    expect(screen.getByText('Set 3')).toBeInTheDocument();
    expect(screen.getByText('Set 4')).toBeInTheDocument();
    expect(screen.getByText('Set 5')).toBeInTheDocument();
  });

  it('atualiza o sacador ao editar games e volta ao recálculo automático após override manual', () => {
    render(<EditScoreModal {...defaultProps} initialServer="player1" />);
    const inputs = screen.getAllByPlaceholderText('0');
    fireEvent.change(inputs[0], { target: { value: '1' } });
    fireEvent.change(inputs[1], { target: { value: '0' } });
    expect(screen.getByRole('button', { name: /R\. Nadal/i })).toHaveClass('bg-telemetry-volt');

    fireEvent.click(screen.getByRole('button', { name: /R\. Federer/i }));
    expect(screen.getByRole('button', { name: /R\. Federer/i })).toHaveClass('bg-telemetry-volt');

    fireEvent.change(inputs[1], { target: { value: '1' } });
    expect(screen.getByRole('button', { name: /R\. Federer/i })).toHaveClass('bg-telemetry-volt');
    fireEvent.change(inputs[0], { target: { value: '2' } });
    expect(screen.getByRole('button', { name: /R\. Nadal/i })).toHaveClass('bg-telemetry-volt');
  });

  it('chama onCancel ao clicar no botão Cancelar', () => {
    render(<EditScoreModal {...defaultProps} />);

    const cancelBtn = screen.getByRole('button', { name: /Cancelar/i });
    fireEvent.click(cancelBtn);

    expect(defaultProps.onCancel).toHaveBeenCalledTimes(1);
  });
});
