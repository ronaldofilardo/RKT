/** @jest-environment jsdom */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ClubMatchViewLinks } from '../club-match-view-links';
import type { ClubMatchItem, MatchLiveActivity } from '../types-matches';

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
  id: 'm-123', state: 'FINISHED', player1: { name: 'Ana' }, player2: { name: 'Bia' }, createdByUserId: 'u-1',
} as unknown as ClubMatchItem;

const makeInProgress = (liveActivity?: MatchLiveActivity | null) => ({
  id: 'm-live', state: 'IN_PROGRESS', player1: { name: 'Ana' }, player2: { name: 'Bia' },
  createdByUserId: 'coach-1', liveActivity,
}) as unknown as ClubMatchItem;

describe('ClubMatchViewLinks', () => {
  it('renderiza link de Stats com prefixo da área ativa para evitar redirect 307', () => {
    render(<ClubMatchViewLinks match={finishedMatch} matchTitle="Ana vs Bia" currentUserId="u-1" />);
    expect(screen.getByRole('link', { name: 'Stats' })).toHaveAttribute('href', '/clube/gestor/match/m-123/report');
  });

  it('mantém fallback "Ao vivo" quando liveActivity não é informado', () => {
    render(<ClubMatchViewLinks match={makeInProgress(undefined)} matchTitle="Ana vs Bia" currentUserId="gestor-1" />);
    expect(screen.getByRole('link', { name: 'Ao vivo' })).toBeInTheDocument();
  });

  test.each([
    ['LIVE_ACTIVE', { status: 'LIVE_ACTIVE', lastActivityAt: null, staleHours: null, staleDays: null }, 'Ao vivo'],
    ['NO_SIGNAL', { status: 'NO_SIGNAL', lastActivityAt: null, staleHours: null, staleDays: null }, 'Sem sinal'],
    ['PAUSED', { status: 'PAUSED', lastActivityAt: null, staleHours: null, staleDays: null }, 'Pausada'],
    ['STARTED_NO_POINTS', { status: 'STARTED_NO_POINTS', lastActivityAt: null, staleHours: null, staleDays: null }, 'Sem pontos'],
    ['STALE horas', { status: 'STALE', lastActivityAt: null, staleHours: 6, staleDays: null }, 'Parada há 6h'],
    ['STALE dias', { status: 'STALE', lastActivityAt: null, staleHours: null, staleDays: 12 }, 'Parada há 12d'],
  ] as const)('exibe rótulo correto para estado %s', (_name, liveActivity, expectedLabel) => {
    const open = jest.fn();
    render(
      <ClubMatchViewLinks
        match={makeInProgress(liveActivity)}
        matchTitle="Ana vs Bia"
        annotatorName="Carter Coach"
        currentUserId="gestor-1"
        floating={{ open }}
      />,
    );
    expect(screen.getByRole('button', { name: expectedLabel })).toBeInTheDocument();
  });
});
