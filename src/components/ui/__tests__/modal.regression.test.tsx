/** @jest-environment jsdom */
import React, { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from '../modal';

function ControlledFormModal() {
  const [value, setValue] = useState('');
  return (
    <Modal open title="Editar" subtitle="Subtítulo descritivo" onClose={() => {}}>
      <input aria-label="Nome" value={value} onChange={(e) => setValue(e.target.value)} />
    </Modal>
  );
}

describe('Modal — regressões de foco, pilha LIFO, scroll lock e ARIA', () => {
  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('mantém foco no input mesmo quando onClose inline muda a cada re-render', () => {
    render(<ControlledFormModal />);
    const input = screen.getByLabelText('Nome');
    input.focus();
    fireEvent.change(input, { target: { value: 'A' } });
    fireEvent.change(input, { target: { value: 'AB' } });
    expect(document.activeElement).toBe(input);
  });

  it('vincula subtitle via aria-describedby e omite botão de backdrop quando closeOnBackdrop=false', () => {
    render(
      <Modal open title="Bloqueado" subtitle="Leia antes" closeOnBackdrop={false} onClose={jest.fn()}>
        <button type="button">OK</button>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    const describedId = dialog.getAttribute('aria-describedby');
    expect(describedId).toBeTruthy();
    expect(document.getElementById(describedId!)).toHaveTextContent('Leia antes');
    expect(screen.queryByRole('button', { name: 'Fechar janela' })).toBeNull();
  });

  it('fecha apenas o modal do topo (LIFO) ao pressionar Escape e preserva scroll lock', () => {
    const closeOuter = jest.fn();
    const closeInner = jest.fn();
    const { rerender } = render(
      <>
        <Modal open title="Externo" onClose={closeOuter}><button type="button">Abrir</button></Modal>
        <Modal open title="Interno" onClose={closeInner}><button type="button">Fechar</button></Modal>
      </>,
    );
    expect(document.body.style.overflow).toBe('hidden');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(closeInner).toHaveBeenCalledTimes(1);
    expect(closeOuter).not.toHaveBeenCalled();

    rerender(<Modal open title="Externo" onClose={closeOuter}><button type="button">Abrir</button></Modal>);
    expect(document.body.style.overflow).toBe('hidden');
    rerender(<div />);
    expect(document.body.style.overflow).toBe('');
  });

  it('prende Tab dentro do modal ativo', () => {
    render(
      <Modal open title="Trap" showCloseButton={false} onClose={jest.fn()}>
        <button type="button">Primeiro</button>
        <button type="button">Último</button>
      </Modal>,
    );
    const first = screen.getByRole('button', { name: 'Primeiro' });
    const last = screen.getByRole('button', { name: 'Último' });
    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
  });
});
