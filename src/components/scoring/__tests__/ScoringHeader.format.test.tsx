/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { ScoringHeader } from '../ScoringHeader';
import { ScoringHeaderMeta } from '../scoring-header-meta';
import type { LiveMatchCounters } from '@/core/scoring/live-tactical-insights';

const emptyCounters: LiveMatchCounters = {
  aces: { p1: 0, p2: 0 },
  doubleFaults: { p1: 0, p2: 0 },
  winners: { p1: 0, p2: 0 },
  breakPoints: { p1: { converted: 0, total: 0, pct: 0 }, p2: { converted: 0, total: 0, pct: 0 } },
  breakPointsSaved: { p1: { saved: 0, total: 0, pct: 0 }, p2: { saved: 0, total: 0, pct: 0 } },
  forcedErrors: { p1: 0, p2: 0 },
  unforcedErrors: { p1: 0, p2: 0 },
  totalPointsWon: { p1: 0, p2: 0 },
};

const baseMatch = {
  player1: { id: 'p1', name: 'Ana Silva' },
  player2: { id: 'p2', name: 'Bia Souza' },
  format: 'BEST_OF_3',
};

describe('ScoringHeader formato no ScoreboardCard', () => {
  it('renderiza o formato curto no cabeçalho do placar com tooltip completo', () => {
    render(
      <ScoringHeader
        match={baseMatch}
        effectiveScoreState={null}
        isSuspended={false}
        liveCounters={emptyCounters}
        completedSetsCount={0}
        p1IsServing
        p2IsServing={false}
        onOpenSetSummary={jest.fn()}
      />,
    );

    const headerCell = screen.getByRole('columnheader', { name: 'Melhor de 3 sets com vantagem' });
    expect(headerCell).toHaveTextContent('M3');
    expect(headerCell).toHaveAttribute('title', 'Melhor de 3 sets com vantagem');
    expect(screen.queryByText('·')).toBeNull();
  });

  it('oculta ScoringHeaderMeta quando não há torneio nem rodada', () => {
    const { container } = render(<ScoringHeaderMeta />);
    expect(container.firstChild).toBeNull();
  });

  it('evita separador órfão quando apenas torneio ou rodada estão presentes', () => {
    const { rerender } = render(<ScoringHeaderMeta tournamentName="Aberto SP" />);
    expect(screen.getByText('Aberto SP')).toBeInTheDocument();
    expect(screen.queryByText('·')).toBeNull();

    rerender(<ScoringHeaderMeta round={2} />);
    expect(screen.getByText('Rodada 2')).toBeInTheDocument();
    expect(screen.queryByText('·')).toBeNull();

    rerender(<ScoringHeaderMeta tournamentName="Aberto SP" round={2} />);
    expect(screen.getByText('·')).toBeInTheDocument();
  });
});
