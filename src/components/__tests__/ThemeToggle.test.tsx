/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';
import { ThemeToggle } from '@/components/ThemeToggle';

function TestConsumer() {
  const { theme, resolvedTheme } = useTheme();
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <span data-testid="resolved-theme">{resolvedTheme}</span>
    </div>
  );
}

describe('ThemeToggle & ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('renderiza um único botão de tema sol/lua (sem Claro/Escuro separados)', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('theme-toggle-button')).toBeInTheDocument();
    expect(screen.queryByTestId('theme-toggle-light')).toBeNull();
    expect(screen.queryByTestId('theme-toggle-dark')).toBeNull();
    expect(screen.queryByTestId('theme-toggle-outdoor')).toBeNull();
    expect(screen.queryByTestId('theme-toggle-system')).toBeNull();
  });

  it('faz fallback para tema escuro quando preferencia legada outdoor esta no localStorage', () => {
    localStorage.setItem('rkt_theme_preference', 'outdoor');
    render(
      <ThemeProvider>
        <ThemeToggle />
        <TestConsumer />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('current-theme').textContent).toBe('dark');
    expect(screen.getByTestId('resolved-theme').textContent).toBe('dark');
    expect(screen.getByTestId('theme-toggle-button')).toHaveAttribute('aria-label', 'Mudar para tema claro');
  });

  it('alterna entre escuro e claro atualizando classes, data-theme e localStorage', () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
        <TestConsumer />
      </ThemeProvider>,
    );

    const button = screen.getByTestId('theme-toggle-button');
    fireEvent.click(button);
    expect(screen.getByTestId('current-theme').textContent).toBe('light');
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('rkt_theme_preference')).toBe('light');
    expect(button).toHaveAttribute('aria-label', 'Mudar para tema escuro');

    fireEvent.click(button);
    expect(screen.getByTestId('current-theme').textContent).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('rkt_theme_preference')).toBe('dark');
    expect(button).toHaveAttribute('aria-label', 'Mudar para tema claro');
  });

  it('exibe rótulo curto quando fullWidth está ativo', () => {
    render(
      <ThemeProvider>
        <ThemeToggle fullWidth />
      </ThemeProvider>,
    );

    expect(screen.getByText('Tema claro')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('theme-toggle-button'));
    expect(screen.getByText('Tema escuro')).toBeInTheDocument();
  });
});
