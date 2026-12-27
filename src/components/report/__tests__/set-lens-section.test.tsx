/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import { SetLensSection } from '../advanced-stats-premium-visuals';
import { premiumVisualsReport, premiumVisualsStats } from './premiumVisualsTestKit';

describe('SetLensSection', () => {
  it('renderiza título e tabs para os sets da partida', () => {
    render(<SetLensSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    expect(screen.getByText(/Set Lens/i)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Set 1/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Set 2/i })).toBeInTheDocument();
  });

  it('exibe placar do set no estilo compacto sem 1x1', () => {
    render(<SetLensSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    fireEvent.click(screen.getByRole('tab', { name: /Set 1/i }));
    const highlight = screen.getByTestId('set-winner-highlight');
    expect(highlight).toHaveTextContent(/Carlos/i);
    expect(highlight).toHaveTextContent(/Rafael/i);
    expect(highlight).not.toHaveTextContent(/1x1/i);
  });

  it('renderiza o mini-radar SVG com eixos de desempenho', () => {
    render(<SetLensSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    expect(screen.getByRole('img', { name: /Mini-radar de desempenho do set/i })).toBeInTheDocument();
    expect(screen.getAllByText(/1º Saque/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/% pontos ganhos com 1º saque/i).length).toBeGreaterThanOrEqual(1);
  });

  it('renderiza barras comparativas com ENF e EF separados', () => {
    render(<SetLensSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    expect(screen.getByText(/Games Ganhos/i)).toBeInTheDocument();
    expect(screen.getByText(/Pontos Totais/i)).toBeInTheDocument();
    expect(screen.getByText(/Erros Não Forçados \(ENF\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Erros Forçados \(EF\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Total de Erros \(ENF \+ EF\)/i)).toBeInTheDocument();
  });

  it('alterna o set ativo ao clicar na tab do Set 2', () => {
    render(<SetLensSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" report={premiumVisualsReport} />);
    fireEvent.click(screen.getByRole('tab', { name: /^Set 2$/i }));
    expect(screen.getByText(/Radar de Desempenho \(Set 2\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('set-winner-highlight')).toHaveTextContent(/Rafael/i);
  });

  it('funciona sem o objeto report via fallback stats.setBreakdown', () => {
    render(<SetLensSection stats={premiumVisualsStats} player1Name="Carlos" player2Name="Rafael" />);
    expect(screen.getByText(/Set Lens/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Mini-radar/i })).toBeInTheDocument();
  });
});
