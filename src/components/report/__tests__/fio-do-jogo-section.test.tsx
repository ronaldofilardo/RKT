/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { FioDoJogoSection } from '../advanced-stats-premium-visuals';
import { premiumVisualsReport, premiumVisualsStats } from './premiumVisualsTestKit';

describe('FioDoJogoSection', () => {
  it('renderiza cabeçalho Momentum & Score Runs e resumo de domínio', () => {
    render(<FioDoJogoSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    expect(screen.getByText(/Momentum & Score Runs/i)).toBeInTheDocument();
    expect(screen.queryByText(/Fio do Jogo/i)).toBeNull();
    expect(screen.queryByText(/Fluxo de Sequências Consecutivas/i)).toBeNull();
    expect(screen.queryByTestId('flow-run-node')).toBeNull();
    expect(screen.getByText(/Domínio em Sequências/i)).toBeInTheDocument();
    expect(screen.getByText(/Maior Sequência/i)).toBeInTheDocument();
    expect(screen.getByText(/Super Runs \(4\+ Pts\)/i)).toBeInTheDocument();
  });

  it('renderiza a fita ponto-a-ponto e abre telemetria ao clicar no bead', () => {
    render(<FioDoJogoSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    expect(screen.getByText(/^Ponto a Ponto$/i)).toBeInTheDocument();
    const beads = screen.getAllByTestId('point-bead');
    expect(beads.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(beads[0]);
    expect(screen.getByText(/Ponto #1/i)).toBeInTheDocument();
  });

  it('permite filtrar os pontos da fita por set', () => {
    render(<FioDoJogoSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    expect(screen.getAllByTestId('point-bead')).toHaveLength(13);
    fireEvent.click(screen.getByRole('button', { name: /^Set 1$/i }));
    expect(screen.getAllByTestId('point-bead')).toHaveLength(9);
  });

  it('funciona sem timelinePoints usando fallback', () => {
    render(<FioDoJogoSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" />);
    expect(screen.getByText(/Momentum & Score Runs/i)).toBeInTheDocument();
    expect(screen.getByText(/Domínio em Sequências/i)).toBeInTheDocument();
  });
});
