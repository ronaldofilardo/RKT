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

describe('PiqueCourtModal — popup da quadra após escolha do ponto', () => {
  it('não renderiza o dialog quando isOpen=false', () => {
    renderModal({ isOpen: false });
    expect(screen.queryByRole('dialog', { name: 'Marcar quique da bola' })).not.toBeInTheDocument();
  });

  it('abre com quadra e botões Registrar (desabilitado), Inverter lado e Limpar (desabilitado)', () => {
    renderModal();
    expect(screen.getByRole('dialog', { name: 'Marcar quique da bola' })).toBeInTheDocument();
    expect(screen.getByText('Lado: recebedor')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quadra — toque onde a bola pousou' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Inverter lado' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Limpar' })).toBeDisabled();
  });

  it('tocar na quadra habilita Registrar e Limpar e envia {x, y, side} ao registrar', () => {
    const { onRegister } = renderModal();
    tapCourt(100, 200);

    expect(screen.getByRole('button', { name: 'Registrar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Limpar' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(onRegister).toHaveBeenCalledWith({ x: 50, y: 50, side: 'receiver' });
  });

  it('Inverter lado alterna recebedor ⇄ sacador e limpa a marcação anterior', () => {
    const { onRegister } = renderModal();
    tapCourt(60, 240);

    fireEvent.click(screen.getByRole('button', { name: 'Inverter lado' }));
    expect(screen.getByText('Lado: sacador')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeDisabled();

    tapCourt(60, 240);
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(onRegister).toHaveBeenCalledWith({ x: 70, y: 40, side: 'server' });
  });

  it('Limpar remove a marcação preservando o lado escolhido', () => {
    renderModal();
    tapCourt(40, 120);
    fireEvent.click(screen.getByRole('button', { name: 'Inverter lado' }));
    tapCourt(40, 120);
    fireEvent.click(screen.getByRole('button', { name: 'Limpar' }));

    expect(screen.getByText('Lado: sacador')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Limpar' })).toBeDisabled();
  });

  it('permite registrar bola fora nas laterais da quadra', () => {
    const { onRegister } = renderModal();
    tapCourt(10, 200);

    expect(screen.getByRole('button', { name: 'Registrar' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(onRegister).toHaveBeenCalledWith({ x: 95, y: 50, side: 'receiver' });
  });

  it('permite registrar bola fora atrás da linha de fundo (no topo após rotação 180°)', () => {
    const { onRegister } = renderModal();
    tapCourt(100, 20);

    expect(screen.getByRole('button', { name: 'Registrar' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Registrar' }));
    expect(onRegister).toHaveBeenCalledWith({ x: 50, y: 95, side: 'receiver' });
  });

  it('botão fechar [x], Escape e clique no backdrop pedem confirmação antes de fechar', () => {
    const { onCancel, onRegister } = renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    expect(onCancel).toHaveBeenCalledTimes(0);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar preenchendo' }));

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continuar preenchendo' }));

    fireEvent.click(screen.getByRole('button', { name: 'Fechar popup de quique' }));
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onRegister).not.toHaveBeenCalled();
  });
});
