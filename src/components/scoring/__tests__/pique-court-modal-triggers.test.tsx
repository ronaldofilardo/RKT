/**
 * @jest-environment jsdom
 */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { PiqueCourtModal } from '@/components/scoring/pique-court-modal';

function renderModal(overrides: Partial<React.ComponentProps<typeof PiqueCourtModal>> = {}) {
  const onRegister = jest.fn();
  const onCancel = jest.fn();
  render(
    <PiqueCourtModal
      isOpen
      courtType="CLAY"
      initialSide="receiver"
      onRegister={onRegister}
      onCancel={onCancel}
      {...overrides}
    />,
  );
  return { onRegister, onCancel };
}

function tapCourt(x = 100, y = 200) {
  const svg = screen.getByRole('button', { name: 'Quadra — toque onde a bola pousou' });
  jest.spyOn(svg, 'getBoundingClientRect').mockReturnValue({
    left: 0, top: 0, width: 200, height: 400, right: 200, bottom: 400, x: 0, y: 0, toJSON: () => ({}),
  } as DOMRect);
  fireEvent.click(svg, { clientX: x, clientY: y });
}

describe('PiqueCourtModal — gatilhos de saque, erro não forçado e No-Ad', () => {
  it('ACE: bloqueia clique fora da caixa alvo, exibe aria-live e aceita clique dentro da caixa', () => {
    const { onRegister } = renderModal({
      trigger: { kind: 'how-ended', option: 'ACE' },
      serveCourtSide: 'deuce',
      allowInvertSide: false,
    });
    expect(screen.queryByRole('button', { name: 'Inverter lado' })).not.toBeInTheDocument();

    tapCourt(40, 80);
    expect(screen.getByRole('status')).toHaveTextContent('ACE deve ser marcado dentro da caixa de saque destacada.');
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeDisabled();

    expect(screen.getByRole('group', { name: 'Efeito do saque' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Slice' }));
    tapCourt(70, 300);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(onRegister).toHaveBeenCalledWith(
      expect.objectContaining({ side: 'receiver' }),
      expect.objectContaining({ effect: 'slice', direction: 'centro', serveCourtSide: 'deuce' }),
    );
  });

  it('Falta NET exibe EFEITO e registra direction undefined', () => {
    const { onRegister } = renderModal({
      trigger: { kind: 'fault', faultType: 'net' },
      serveCourtSide: 'ad',
      initialSide: 'server',
      allowInvertSide: false,
    });
    expect(screen.getByRole('group', { name: 'Efeito do saque' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'TopSpin' }));
    tapCourt(100, 344);
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(onRegister).toHaveBeenCalledWith(
      expect.objectContaining({ side: 'server' }),
      { effect: 'topspin', direction: undefined, serveCourtSide: 'ad' },
    );
  });

  it('ERRO_NAO_FORCADO: alterna entre Fora (OUT) e Rede (NET) e envia errorOutcome no onRegister', () => {
    const { onRegister } = renderModal({
      trigger: { kind: 'how-ended', option: 'ERRO_NAO_FORCADO' },
      serveCourtSide: 'deuce',
      isDoubles: false,
    });
    expect(screen.getByRole('group', { name: 'Tipo de erro' })).toBeInTheDocument();

    tapCourt(100, 200);
    expect(screen.getByRole('status')).toHaveTextContent('Erro fora deve ser marcado fora dos limites da quadra.');

    fireEvent.click(screen.getByRole('button', { name: 'Rede (NET)' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    tapCourt(100, 344);
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(onRegister).toHaveBeenCalledWith(expect.objectContaining({ side: 'receiver' }), { errorOutcome: 'net' });
  });

  it('ponto decisivo No-Ad exibe seletor Iguais / Vantagem para ACE e faltas', () => {
    renderModal({
      trigger: { kind: 'how-ended', option: 'ACE' },
      serveCourtSide: 'deuce',
      isDecidingPoint: true,
      allowInvertSide: false,
    });
    expect(screen.getByRole('group', { name: 'Lado do saque no ponto decisivo' })).toBeInTheDocument();
    const adBtn = screen.getByRole('button', { name: 'Vantagem' });
    fireEvent.click(adBtn);
    expect(adBtn).toHaveAttribute('aria-pressed', 'true');
  });
});
