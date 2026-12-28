/** @jest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from '../modal';

describe('Modal', () => {
  it('não renderiza quando open é false', () => {
    const { container } = render(<Modal open={false} onClose={jest.fn()} title="Oculto"><p>Conteúdo</p></Modal>);
    expect(container.firstChild).toBeNull();
  });

  it('expõe role="dialog", aria-modal e aria-labelledby ligado ao título', () => {
    render(<Modal open onClose={jest.fn()} title="Editar Plano" subtitle="Ajuste valores"><p>Corpo</p></Modal>);
    const dialog = screen.getByRole('dialog', { name: 'Editar Plano' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Ajuste valores')).toBeInTheDocument();
  });

  it('fecha ao pressionar Escape', () => {
    const onClose = jest.fn();
    render(<Modal open onClose={onClose} title="Fechável"><p>Corpo</p></Modal>);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('fecha ao clicar no botão Fechar', () => {
    const onClose = jest.fn();
    render(<Modal open onClose={onClose} title="Botão Fechar"><p>Corpo</p></Modal>);
    fireEvent.click(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('não fecha com Escape quando closeOnEscape é false', () => {
    const onClose = jest.fn();
    render(<Modal open closeOnEscape={false} onClose={onClose} title="Bloqueado"><p>Corpo</p></Modal>);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });
});
