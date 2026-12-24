/** @jest-environment jsdom */
import { render, screen, fireEvent } from '@testing-library/react';
import { DiscardConfirmDialog } from '../DiscardConfirmDialog';

describe('DiscardConfirmDialog', () => {
  it('renderiza com copy padrão, zIndexClass customizado e dispara callbacks', () => {
    const onConfirm = jest.fn();
    const onCancel = jest.fn();

    render(
      <DiscardConfirmDialog
        open
        zIndexClass="z-[2200]"
        onConfirm={onConfirm}
        onCancel={onCancel}
      />,
    );

    const overlay = screen.getByTestId('confirm-alert-dialog-overlay');
    expect(overlay.className).toContain('z-[2200]');
    expect(overlay.className).toContain('fixed inset-0');
    expect(screen.getByText('Descartar alterações?')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Continuar preenchendo' }));
    expect(onCancel).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('usa posicionamento absolute quando portalContainer é informado', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    render(
      <DiscardConfirmDialog
        open
        portalContainer={container}
        onConfirm={jest.fn()}
        onCancel={jest.fn()}
      />,
    );

    const overlay = container.querySelector('[data-testid="confirm-alert-dialog-overlay"]');
    expect(overlay?.className).toContain('absolute inset-0');
    document.body.removeChild(container);
  });
});
