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

  it('ACE: bloqueia clique fora da caixa alvo, exibe aria-live e aceita clique dentro da caixa', () => {
    const { onRegister } = renderModal({
      trigger: { kind: 'how-ended', option: 'ACE' },
      serveCourtSide: 'deuce',
      allowInvertSide: false,
    });
    expect(screen.queryByRole('button', { name: 'Inverter lado' })).not.toBeInTheDocument();

    // Topo esquerdo da tela (rawX=20, rawY=20 → x=80%, y=80% atrás da linha de saque) é proibido no ACE
    tapCourt(40, 80);
    expect(screen.getByRole('status')).toHaveTextContent('ACE deve ser marcado dentro da caixa de saque destacada.');
    expect(screen.getByRole('button', { name: 'Registrar' })).toBeDisabled();

    // Caixa de saque deuce após rotate(180): rawX≈35% (70px), rawY≈75% (300px) → gx≈169, gy≈110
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

    // Em OUT, clicar no meio da quadra é bloqueado
    tapCourt(100, 200);
    expect(screen.getByRole('status')).toHaveTextContent('Erro fora deve ser marcado fora dos limites da quadra.');

    // Muda para NET e clica perto da rede (base da tela → rawY=86% → gy≈60)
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
