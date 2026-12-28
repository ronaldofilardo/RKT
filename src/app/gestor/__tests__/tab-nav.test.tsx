/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TabNav } from '../tab-nav';

describe('TabNav - Painel do Gestor', () => {
  it('renderiza os títulos das abas sem contadores numéricos', () => {
    const handleTabChange = jest.fn();
    render(<TabNav tab="coaches" onTabChange={handleTabChange} />);

    expect(screen.getByRole('tab', { name: 'Treinadores' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Atletas' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Afiliados/i })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Partidas' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Clube' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Ajuda' })).toBeInTheDocument();
  });

  it('chama onTabChange quando uma aba é clicada', () => {
    const handleTabChange = jest.fn();
    render(<TabNav tab="coaches" onTabChange={handleTabChange} />);

    fireEvent.click(screen.getByRole('tab', { name: 'Atletas' }));
    expect(handleTabChange).toHaveBeenCalledWith('athletes');
  });

  it('aplica classes de alto contraste na aba ativa e omite badges numéricos', () => {
    const handleTabChange = jest.fn();
    render(<TabNav tab="coaches" onTabChange={handleTabChange} />);

    const activeBtn = screen.getByRole('tab', { name: 'Treinadores' });
    const inactiveBtn = screen.getByRole('tab', { name: 'Atletas' });

    expect(activeBtn).toHaveAttribute('aria-selected', 'true');
    expect(activeBtn.className).toContain('text-telemetry-text-primary');
    expect(activeBtn.className).toContain('border-telemetry-blue-light');
    expect(activeBtn.className).not.toContain('text-telemetry-blue ');
    expect(activeBtn.textContent).toBe('Treinadores');

    expect(inactiveBtn).toHaveAttribute('aria-selected', 'false');
    expect(inactiveBtn.className).toContain('text-telemetry-text-muted');
    expect(inactiveBtn.textContent).toBe('Atletas');
  });
});
