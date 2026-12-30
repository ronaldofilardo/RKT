/** @jest-environment jsdom */
import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { ActionSecondaryControls } from '../action-bar-secondary-controls';

function renderControls() {
  render(
    <ActionSecondaryControls
      canEdit
      serveStep="none"
      commentDisabled={false}
      onEditScore={jest.fn()}
      onTimeline={jest.fn()}
      canOpenTimeline
      onShare={jest.fn()}
      onClose={jest.fn()}
    />,
  );
}

describe('ActionSecondaryControls e ActionBarMoreMenu', () => {
  it('mantém Compartilhar, Sair e Mais visíveis e oculta ações secundárias inicialmente', () => {
    renderControls();
    expect(screen.getByRole('button', { name: 'Compartilhar partida' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair da partida' })).toBeInTheDocument();
    expect(screen.getByTestId('more-actions-button')).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Corrigir placar' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Ver timeline da partida' })).toBeNull();
  });

  it('abre popover ao clicar em Mais e fecha com Escape devolvendo foco', () => {
    renderControls();
    const trigger = screen.getByTestId('more-actions-button');
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Corrigir placar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver timeline da partida' })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
    expect(screen.queryByRole('button', { name: 'Corrigir placar' })).toBeNull();
  });
});
