/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { PiqueCourtModal } from '@/components/scoring/pique-court-modal';

describe('PiqueCourtModal — rótulo contextual no botão Registrar', () => {
  it.each<[string | undefined, string]>([
    ['ACE', 'Registrar ACE'],
    ['Winner', 'Registrar Winner'],
    ['Erro Não Forçado', 'Registrar Erro Não Forçado'],
    ['OUT', 'Registrar OUT'],
    [undefined, 'Registrar'],
  ])('quando actionLabel=%s exibe "%s" no botão primário', (actionLabel, expectedText) => {
    render(
      <PiqueCourtModal
        isOpen
        courtType="CLAY"
        initialSide="receiver"
        actionLabel={actionLabel}
        onRegister={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    const button = screen.getByRole('button', { name: expectedText });
    expect(button).toBeInTheDocument();
    expect(button).toBeDisabled();
  });
});
