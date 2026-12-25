/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ClubMatchViewLinks } from '../club-match-view-links';
import type { ClubMatchItem } from '../types';

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

jest.mock('@/hooks/use-area-path', () => ({
  useAreaPath: () => (path: string) => `/clube/gestor${path}`,
}));

const finishedMatch = {
  id: 'm-123',
  state: 'FINISHED',
  player1: { name: 'Ana' },
  player2: { name: 'Bia' },
  createdByUserId: 'u-1',
} as unknown as ClubMatchItem;

describe('ClubMatchViewLinks', () => {
  it('renderiza link de Stats com prefixo da área ativa para evitar redirect 307', () => {
    render(
      <ClubMatchViewLinks
        match={finishedMatch}
        matchTitle="Ana vs Bia"
        currentUserId="u-1"
      />,
    );

    const statsLink = screen.getByRole('link', { name: 'Stats' });
    expect(statsLink).toHaveAttribute('href', '/clube/gestor/match/m-123/report');
  });
});
