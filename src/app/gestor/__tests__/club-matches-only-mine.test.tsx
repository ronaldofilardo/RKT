/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ClubMatchesTable } from '../club-matches-table';
import { filterByAnnotator } from '../club-matches-filter.logic';
import type { ClubMatchItem } from '../types';

jest.mock('@/contexts/FloatingSpectatorContext', () => ({
  useFloatingSpectatorOptional: () => null,
}));

function makeItem(id: string, createdByUserId: string, p1Name: string, isTemplate = false): ClubMatchItem {
  return {
    id,
    state: 'SCHEDULED',
    format: 'BEST_OF_3',
    createdAt: '2026-10-29T10:00:00Z',
    startedAt: null,
    finishedAt: null,
    createdByUserId,
    isTemplate,
    player1: { id: `${id}-p1`, name: p1Name },
    player2: { id: `${id}-p2`, name: 'Adversário' },
    createdByUser: { id: createdByUserId, name: 'Autor', email: `${createdByUserId}@x.com` },
  };
}

describe('Gestor Partidas — filtro Minhas partidas', () => {
  it('filterByAnnotator filtra partidas e cartazes criados pelo próprio gestor', () => {
    const items = [
      makeItem('m1', 'gestor-1', 'Ana', false),
      makeItem('m2', 'gestor-1', 'Cartaz Gestor', true),
      makeItem('m3', 'coach-1', 'Bia', false),
      makeItem('m4', 'coach-1', 'Cartaz Coach', true),
    ];
    const filtered = filterByAnnotator(items, null, false, true, 'gestor-1');
    expect(filtered.map((m) => m.id)).toEqual(['m1', 'm2']);
  });

  it('oculta checkbox sem currentUserId e filtra ao marcar com currentUserId', () => {
    const items = [makeItem('m1', 'gestor-1', 'Ana'), makeItem('m2', 'coach-1', 'Bia')];
    const { rerender } = render(<ClubMatchesTable matches={items} />);
    expect(screen.queryByLabelText('Minhas partidas')).toBeNull();

    rerender(<ClubMatchesTable matches={items} currentUserId="gestor-1" />);
    const checkbox = screen.getByLabelText('Minhas partidas');
    expect(screen.getByText(/Bia/)).toBeInTheDocument();

    fireEvent.click(checkbox);
    expect(screen.getByText(/Ana/)).toBeInTheDocument();
    expect(screen.queryByText(/Bia/)).toBeNull();
  });
});
