/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ClubMatchesTable } from '../club-matches-table';
import { resolveAnnotationViewControls } from '../club-match-formatters';
import { useFloatingSpectatorOptional } from '@/contexts/FloatingSpectatorContext';
import type { ClubMatchItem } from '../types';

jest.mock('@/contexts/FloatingSpectatorContext', () => ({
  useFloatingSpectatorOptional: jest.fn(),
}));

const mockedHook = useFloatingSpectatorOptional as jest.Mock;

const makeMatch = (id: string, state: string, userId: string, name: string, extras: Partial<ClubMatchItem> = {}): ClubMatchItem => ({
  id, state, format: 'BEST_OF_3', createdAt: '2026-12-01T10:00:00Z', startedAt: null, finishedAt: null,
  createdByUserId: userId, player1: { id: 'p1', name: 'Ana' }, player2: { id: 'p2', name: 'Bia' },
  createdByUser: { id: userId, name, email: `${userId}@x.com` }, ...extras,
});

describe('resolveAnnotationViewControls', () => {
  it.each([
    ['IN_PROGRESS de outro', { state: 'IN_PROGRESS', createdByUserId: 'c1' }, 'g1', { showLive: true, showStats: true }],
    ['IN_PROGRESS do gestor', { state: 'IN_PROGRESS', createdByUserId: 'g1' }, 'g1', { showLive: false, showStats: true }],
    ['FINISHED do gestor', { state: 'FINISHED', createdByUserId: 'g1' }, 'g1', { showLive: false, showStats: true }],
    ['FINISHED de outro', { state: 'FINISHED', createdByUserId: 'c1' }, 'g1', { showLive: false, showStats: true }],
    ['SCHEDULED', { state: 'SCHEDULED', createdByUserId: 'c1' }, 'g1', { showLive: false, showStats: false }],
    ['CANCELLED', { state: 'CANCELLED', createdByUserId: 'c1' }, 'g1', { showLive: false, showStats: false }],
    ['template', { state: 'IN_PROGRESS', createdByUserId: 'c1', isTemplate: true }, 'g1', { showLive: false, showStats: false }],
    ['public template', { state: 'IN_PROGRESS', createdByUserId: 'c1', isPublicTemplate: true }, 'g1', { showLive: false, showStats: false }],
  ])('%s', (_label, match, currentUserId, expected) => {
    expect(resolveAnnotationViewControls(match, currentUserId)).toEqual(expected);
  });
});

describe('ClubMatchesTable — controles por anotação', () => {
  it('IN_PROGRESS de outro anotador exibe Ao vivo (popup) e Stats sem botão de timeline', () => {
    const open = jest.fn();
    mockedHook.mockReturnValue({ open });
    render(<ClubMatchesTable matches={[makeMatch('m1', 'IN_PROGRESS', 'c1', 'Coach')]} currentUserId="g1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Ao vivo' }));
    expect(open).toHaveBeenCalledWith('m1', 'Ana × Bia');
    expect(screen.getByTitle('Ver estatísticas (Coach)')).toHaveAttribute('href', '/match/m1/report');
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });

  it('IN_PROGRESS do próprio gestor oculta Ao vivo e exibe Stats', () => {
    mockedHook.mockReturnValue({ open: jest.fn() });
    render(<ClubMatchesTable matches={[makeMatch('m2', 'IN_PROGRESS', 'g1', 'Ronaldo')]} currentUserId="g1" />);

    expect(screen.queryByRole('button', { name: 'Ao vivo' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Ao vivo' })).toBeNull();
    expect(screen.getByTitle('Ver estatísticas (Ronaldo)')).toHaveAttribute('href', '/match/m2/report');
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });

  it('múltiplas anotações na mesma linha mantêm links e rótulos distintos por anotador', () => {
    const open = jest.fn();
    mockedHook.mockReturnValue({ open });
    const coach = makeMatch('m-coach', 'IN_PROGRESS', 'c1', 'Coach', { sourceMatchId: 'tpl-1' });
    const ronaldo = makeMatch('m-ronaldo', 'FINISHED', 'g1', 'Ronaldo', { sourceMatchId: 'tpl-1' });
    render(<ClubMatchesTable matches={[coach, ronaldo]} currentUserId="g1" currentUserRole="GESTOR" />);

    fireEvent.click(screen.getByTitle('Acompanhar ao vivo (Coach)'));
    expect(open).toHaveBeenCalledWith('m-coach', 'Ana × Bia');
    expect(screen.getByTitle('Ver estatísticas (Coach)')).toHaveAttribute('href', '/match/m-coach/report');
    expect(screen.getByTitle('Ver estatísticas (Ronaldo)')).toHaveAttribute('href', '/match/m-ronaldo/report');
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });

  it('oculta todos os controles para SCHEDULED, CANCELLED e template', () => {
    mockedHook.mockReturnValue({ open: jest.fn() });
    const items = [
      makeMatch('s1', 'SCHEDULED', 'c1', 'Coach'),
      makeMatch('c1', 'CANCELLED', 'c2', 'Outro'),
      makeMatch('t1', 'IN_PROGRESS', 'g1', 'Cartaz', { isTemplate: true }),
    ];
    render(<ClubMatchesTable matches={items} currentUserId="g1" />);

    expect(screen.queryByRole('button', { name: 'Ao vivo' })).toBeNull();
    expect(screen.queryByRole('link', { name: 'Stats' })).toBeNull();
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });

  it('preserva controles de visualização em modo consulta (isReadOnly)', () => {
    mockedHook.mockReturnValue({ open: jest.fn() });
    render(<ClubMatchesTable matches={[makeMatch('m-ro', 'IN_PROGRESS', 'c1', 'Coach')]} currentUserId="g1" isReadOnly />);

    expect(screen.getByText('Congelada')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ao vivo' })).toBeInTheDocument();
    expect(screen.getByTitle('Ver estatísticas (Coach)')).toHaveAttribute('href', '/match/m-ro/report');
    expect(screen.queryByRole('link', { name: /Ver timeline/i })).toBeNull();
  });
});
