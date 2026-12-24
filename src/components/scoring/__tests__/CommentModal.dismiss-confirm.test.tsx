/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { CommentModal } from '../CommentModal';

describe('CommentModal — confirmação de descarte', () => {
  it('preserva o texto digitado ao cancelar descarte e fecha ao confirmar', () => {
    const onClose = jest.fn();
    render(<CommentModal isOpen onClose={onClose} onSave={jest.fn()} />);

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'Meu comentário importante' } });

    fireEvent.click(screen.getByRole('button', { name: 'Fechar comentário' }));
    expect(screen.getByText('Descartar alterações?')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Continuar preenchendo' }));
    expect(screen.queryByText('Descartar alterações?')).not.toBeInTheDocument();
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('Meu comentário importante');

    fireEvent.keyDown(screen.getByRole('button', { name: 'Fechar comentário' }), { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Descartar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
