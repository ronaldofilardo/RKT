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

    expect(screen.getByRole('button', { name: 'Treinadores' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Atletas' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Afiliados/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Partidas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Clube' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajuda' })).toBeInTheDocument();
  });

  it('chama onTabChange quando uma aba é clicada', () => {
    const handleTabChange = jest.fn();
    render(<TabNav tab="coaches" onTabChange={handleTabChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Atletas' }));
    expect(handleTabChange).toHaveBeenCalledWith('athletes');
  });

  it('aplica classes de alto contraste na aba ativa e omite badges numéricos', () => {
    const handleTabChange = jest.fn();
    render(<TabNav tab="coaches" onTabChange={handleTabChange} />);

    const activeBtn = screen.getByRole('button', { name: 'Treinadores' });
    const inactiveBtn = screen.getByRole('button', { name: 'Atletas' });

    expect(activeBtn.className).toContain('text-telemetry-text-primary');
    expect(activeBtn.className).toContain('border-telemetry-blue-light');
    expect(activeBtn.className).not.toContain('text-telemetry-blue ');
    expect(activeBtn.querySelector('span')).toBeNull();

    expect(inactiveBtn.className).toContain('text-telemetry-text-muted');
    expect(inactiveBtn.querySelector('span')).toBeNull();
  });
});
