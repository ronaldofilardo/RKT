/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { PiqueCourtModal } from '@/components/scoring/pique-court-modal';

describe('PiqueCourtModal — UX de lado, nomes e restrição em ACE', () => {
  it('oculta Inverter lado quando allowInvertSide=false', () => {
    render(
      <PiqueCourtModal
        isOpen
        courtType="HARD"
        initialSide="receiver"
        actionLabel="ACE"
        allowInvertSide={false}
        serverName="Ana"
        receiverName="Bia"
        onRegister={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.queryByRole('button', { name: 'Inverter lado' })).not.toBeInTheDocument();
    expect(screen.getByText('Quadra de Bia (recebedor)')).toBeInTheDocument();
    expect(screen.getByText('Bia · recebedor')).toBeInTheDocument();
  });

  it('atualiza o nome e a faixa na quadra ao inverter lado', () => {
    render(
      <PiqueCourtModal
        isOpen
        courtType="CLAY"
        initialSide="receiver"
        serverName="João"
        receiverName="Pedro"
        onRegister={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    expect(screen.getByText('Quadra de Pedro (recebedor)')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Inverter lado' }));
    expect(screen.getByText('Quadra de João (sacador)')).toBeInTheDocument();
    expect(screen.getByText('João · sacador')).toBeInTheDocument();
  });
});
