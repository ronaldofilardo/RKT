/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DoublesInitialFormationBody } from '../doubles-initial-formation-body';
import { Game2ServerSelectionModal } from '../Game2ServerSelectionModal';

describe('Alinhamento vertical Dupla 1 (esq) e Dupla 2 (dir)', () => {
  it('DoublesInitialFormationBody mantém Dupla 1 à esquerda e Dupla 2 à direita quando D2 saca', () => {
    render(
      <DoublesInitialFormationBody
        servingSide="player2"
        onServingSideChange={jest.fn()}
        p1={{ id: 'p1', name: 'Pedro' }}
        p1Partner={{ id: 'p1p', name: 'R. Fill' }}
        p2={{ id: 'p2', name: 'A. Fahd' }}
        p2Partner={{ id: 'p2p', name: 'A. Baena' }}
        activeServerId="p2"
        onSelectServer={jest.fn()}
        activeReceiverDeuceId="p1"
        onSelectReceiverDeuce={jest.fn()}
      />
    );

    const d1Header = screen.getByText('Recebedor no Deuce (Lado Direito) - Dupla 1');
    const d2Header = screen.getByText('Quem começa sacando na Dupla 2?');
    const d1Card = d1Header.closest('div')!;
    const d2Card = d2Header.closest('div')!;

    expect(d1Card).toHaveTextContent('Deuce: Pedro');
    expect(d2Card).toHaveTextContent('1º: A. Fahd');
    expect(d1Card.compareDocumentPosition(d2Card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('Game2ServerSelectionModal aplica sm:order-2 no sacador e sm:order-1 no recebedor quando D2 saca', () => {
    render(
      <Game2ServerSelectionModal
        isOpen={true}
        onClose={jest.fn()}
        servingSide="player2"
        teamName="Dupla 2"
        player1={{ id: 'p2', name: 'A. Fahd' }}
        player2={{ id: 'p2p', name: 'A. Baena' }}
        receiverPlayer1={{ id: 'p1', name: 'Pedro' }}
        receiverPlayer2={{ id: 'p1p', name: 'R. Fill' }}
        onConfirm={jest.fn()}
      />
    );

    expect(screen.getByText('Quem começa sacando na Dupla 2?').closest('div')).toHaveClass('sm:order-2');
    expect(screen.getByText('Quem começa recebendo no deuce?').closest('div')).toHaveClass('sm:order-1');
  });
});
