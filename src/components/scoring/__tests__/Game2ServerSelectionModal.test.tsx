/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Game2ServerSelectionModal } from '../Game2ServerSelectionModal';

describe('Game2ServerSelectionModal — Regra 14 ITF Just-in-Time', () => {
  it('exibe micro-prompt do Game 2 para escolher quem saca na dupla', async () => {
    const onConfirm = jest.fn();
    const onClose = jest.fn();

    render(
      <Game2ServerSelectionModal
        isOpen={true}
        onClose={onClose}
        servingSide="player2"
        teamName="Dupla 2"
        player1={{ id: 'p2', name: 'Novak Djokovic' }}
        player2={{ id: 'p2p', name: 'Roger Federer' }}
        receiverPlayer1={{ id: 'p2r1', name: 'Rafael Nadal' }}
        receiverPlayer2={{ id: 'p2r2', name: 'Carlos Alcaraz' }}
        currentServerId="p2"
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByText('Quem começa sacando o segundo game?')).toBeInTheDocument();
    expect(screen.getByText('Dupla 2')).toBeInTheDocument();
    expect(screen.getByText('Quem começa sacando na Dupla 2?')).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /R\. Federer/i }));
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^Confirmar$/i }));
    });

    expect(onConfirm).toHaveBeenCalledWith('p2p', 'p2r1');
    expect(onClose).toHaveBeenCalled();
  });
});
