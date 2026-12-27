/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import { PlayerColorProvider, MATCH_WINNER_TEXT, NEUTRAL_TEXT, NEUTRAL_BORDER, WINNER_BORDER } from '@/components/ui/player-color.context';
import { SetLensSection } from '../advanced-stats-premium-visuals';
import { premiumVisualsReport, premiumVisualsStats } from './premiumVisualsTestKit';

describe('SetLensSection — cores distintas no radar', () => {
  it('mantém cores e traçados distintos quando P2 está destacado', () => {
    render(
      <PlayerColorProvider colors={{ p1: NEUTRAL_TEXT, p2: MATCH_WINNER_TEXT, p1Border: NEUTRAL_BORDER, p2Border: WINNER_BORDER }}>
        <SetLensSection stats={premiumVisualsStats} player1Name="Gabriel Sares da Silva" player2Name="Hiro" report={premiumVisualsReport} />
      </PlayerColorProvider>,
    );

    const p1Poly = screen.getByTestId('radar-polygon-p1');
    const p2Poly = screen.getByTestId('radar-polygon-p2');
    expect(p1Poly).toHaveAttribute('stroke', '#F8FAFC');
    expect(p2Poly).toHaveAttribute('stroke', '#CCFF00');
    expect(p1Poly).toHaveAttribute('stroke-dasharray', '4 3');
    expect(p2Poly).not.toHaveAttribute('stroke-dasharray');
  });

  it('usa cor neutra para ambos quando nenhum jogador está destacado', () => {
    render(
      <PlayerColorProvider colors={{ p1: NEUTRAL_TEXT, p2: NEUTRAL_TEXT, p1Border: NEUTRAL_BORDER, p2Border: NEUTRAL_BORDER }}>
        <SetLensSection stats={premiumVisualsStats} player1Name="Gabriel" player2Name="Hiro" report={premiumVisualsReport} />
      </PlayerColorProvider>,
    );

    expect(screen.getByTestId('radar-polygon-p1')).toHaveAttribute('stroke', '#F8FAFC');
    expect(screen.getByTestId('radar-polygon-p2')).toHaveAttribute('stroke', '#F8FAFC');
  });
});
