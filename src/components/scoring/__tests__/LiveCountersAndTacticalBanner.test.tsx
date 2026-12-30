/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { LiveCountersBar } from '../LiveCountersBar';
import { TacticalInsightBanner } from '../TacticalInsightBanner';
import type { LiveMatchCounters, TacticalInsight } from '@/core/scoring/live-tactical-insights';

describe('LiveCountersBar e TacticalInsightBanner', () => {
  const mockCounters: LiveMatchCounters = {
    aces: { p1: 3, p2: 1 },
    doubleFaults: { p1: 0, p2: 2 },
    winners: { p1: 4, p2: 2 },
    breakPoints: {
      p1: { converted: 1, total: 2, pct: 50 },
      p2: { converted: 0, total: 1, pct: 0 },
    },
    breakPointsSaved: {
      p1: { saved: 1, total: 1, pct: 100 },
      p2: { saved: 1, total: 2, pct: 50 },
    },
    forcedErrors: { p1: 2, p2: 4 },
    unforcedErrors: { p1: 3, p2: 7 },
    totalPointsWon: { p1: 15, p2: 10 },
  };

  describe('LiveCountersBar', () => {
    it('não renderiza nada se não houver pontos jogados', () => {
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

      const { container } = render(
        <LiveCountersBar counters={emptyCounters} player1Name="Nadal" player2Name="Alcaraz" />,
      );
      expect(container.firstChild).toBeNull();
    });

    it('inicia colapsada por padrão e expande/recolhe ao clicar', () => {
      render(
        <LiveCountersBar
          counters={mockCounters}
          player1Name="Nadal"
          player2Name="Alcaraz"
          completedSetsCount={1}
          onOpenSetSummary={() => undefined}
        />,
      );

      expect(screen.getByTestId('live-counters-bar')).toBeInTheDocument();
      expect(screen.getByText('Estatísticas ao Vivo')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Análise do Set/i })).toBeInTheDocument();
      expect(screen.queryByText('Aces')).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: /Expandir estatísticas ao vivo/i }));

      expect(screen.getByText('Aces')).toBeInTheDocument();
      expect(screen.getByText('Duplas Faltas')).toBeInTheDocument();
      expect(screen.getByText('Winners')).toBeInTheDocument();
      expect(screen.queryByText('Break Points')).toBeNull();

      fireEvent.click(screen.getByRole('button', { name: /Recolher estatísticas ao vivo/i }));
      expect(screen.queryByText('Aces')).toBeNull();
    });

    it('aplica text-telemetry-volt para o sacador e text-telemetry-text-primary para o recebedor', () => {
      // p2 está sacando (ex.: Jannik Sinner) e p1 está recebendo (ex.: Carlos Alcaraz)
      render(
        <LiveCountersBar
          counters={mockCounters}
          player1Name="Carlos Alcaraz"
          player2Name="Jannik Sinner"
          p1IsServing={false}
          p2IsServing={true}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: /Expandir estatísticas ao vivo/i }));

      // No card de Aces: p1 tem 3, p2 tem 1
      const p1Ace = screen.getByTitle('Carlos: 3');
      const p2Ace = screen.getByTitle('Jannik: 1');

      expect(p1Ace).toHaveClass('text-telemetry-text-primary');
      expect(p2Ace).toHaveClass('text-telemetry-volt');
    });

    it('inverte as cores quando p1 passa a sacar', () => {
      render(
        <LiveCountersBar
          counters={mockCounters}
          player1Name="Carlos Alcaraz"
          player2Name="Jannik Sinner"
          p1IsServing={true}
          p2IsServing={false}
        />,
      );
      fireEvent.click(screen.getByRole('button', { name: /Expandir estatísticas ao vivo/i }));

      const p1Ace = screen.getByTitle('Carlos: 3');
      const p2Ace = screen.getByTitle('Jannik: 1');

      expect(p1Ace).toHaveClass('text-telemetry-volt');
      expect(p2Ace).toHaveClass('text-telemetry-text-primary');
    });
  });

  describe('TacticalInsightBanner', () => {
    const mockInsights: TacticalInsight[] = [
      {
        id: 'insight-1',
        type: 'weakness',
        title: 'Fraqueza no Backhand',
        message: 'Alcaraz: 71% dos erros não-forçados no 2º set foram de Backhand.',
        playerSide: 'player2',
        icon: '⚠️',
      },
    ];

    it('não renderiza nada se a lista de insights for vazia', () => {
      const { container } = render(<TacticalInsightBanner insights={[]} />);
      expect(container.firstChild).toBeNull();
    });

    it('renderiza banner de insight tático em linha única com ícone, título e mensagem', () => {
      render(<TacticalInsightBanner insights={mockInsights} />);

      expect(screen.getByTestId('tactical-insight-banner')).toBeInTheDocument();
      expect(screen.getByText('Fraqueza no Backhand')).toBeInTheDocument();
      expect(
        screen.getByText('Alcaraz: 71% dos erros não-forçados no 2º set foram de Backhand.'),
      ).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Ocultar insight tático/i })).toBeNull();
    });
  });
});
