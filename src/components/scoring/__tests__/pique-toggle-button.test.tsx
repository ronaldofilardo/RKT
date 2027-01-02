/**
 * @jest-environment jsdom
 */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { PiqueToggleButton } from '@/components/scoring/pique-toggle-button';

describe('PiqueToggleButton — toggle "📍" (Quique) no footer', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('não renderiza sem handler (fora do fluxo de anotação)', () => {
    render(<PiqueToggleButton piqueEnabled />);
    expect(screen.queryByRole('button', { name: 'Marcar quique na quadra' })).not.toBeInTheDocument();
  });

  it('exibe apenas ícone sem texto, sem atributo title nativo e mostra tooltip acima no hover', () => {
    jest.useFakeTimers();
    const onToggle = jest.fn();
    render(<PiqueToggleButton piqueEnabled={false} onPiqueToggle={onToggle} />);

    const btn = screen.getByRole('button', { name: 'Marcar quique na quadra' });
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    expect(btn.querySelector('svg')).toBeInTheDocument();
    expect(btn).not.toHaveTextContent(/Quique/i);
    expect(btn).not.toHaveAttribute('title');

    fireEvent.mouseEnter(btn);
    act(() => { jest.advanceTimersByTime(800); });
    expect(screen.getByRole('tooltip')).toHaveTextContent('Marcar quique na quadra');

    fireEvent.click(btn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('reflete o estado ativo quando piqueEnabled=true', () => {
    render(<PiqueToggleButton piqueEnabled onPiqueToggle={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Marcar quique na quadra' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('fica desabilitado quando disabled', () => {
    render(<PiqueToggleButton piqueEnabled={false} onPiqueToggle={jest.fn()} disabled />);
    expect(screen.getByRole('button', { name: 'Marcar quique na quadra' })).toBeDisabled();
  });
});
