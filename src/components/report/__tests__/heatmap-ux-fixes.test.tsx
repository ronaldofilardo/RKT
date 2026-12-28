/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { CourtHeatmap } from '@/components/report/CourtHeatmap';
import { HeatmapSection } from '@/components/report/advanced-stats-heatmap-section';
import { resolveDetailChipClass } from '@/components/report/fio-do-jogo-ribbon-chips.logic';
import { TimelineLegend } from '@/components/scoring/timeline-legend';
import { TimelineTableHead } from '@/components/scoring/timeline-table-head';
import { BrandLogo } from '@/components/ui/brand-logo';
import type { HeatmapSpot } from '@/core/report/heatmap-stats.logic';

beforeEach(() => {
  const gradient = { addColorStop: jest.fn() };
  jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    clearRect: jest.fn(), save: jest.fn(), translate: jest.fn(), rotate: jest.fn(),
    restore: jest.fn(), fillRect: jest.fn(), beginPath: jest.fn(), arc: jest.fn(),
    fill: jest.fn(), stroke: jest.fn(), moveTo: jest.fn(), lineTo: jest.fn(),
    strokeRect: jest.fn(), createRadialGradient: jest.fn(() => gradient),
  } as never);
});

afterEach(() => {
  jest.restoreAllMocks();
});

const sampleSpots: HeatmapSpot[] = [
  { x: 40, y: 20, side: 'receiver', courtScope: 'target', pointType: 'ACE', situacao: 'saque', golpe: 'saque', direcao: 'centro', efeito: 'flat' },
  { x: 50, y: 12, side: 'server', courtScope: 'own', pointType: 'DOUBLE_FAULT', situacao: 'saque', golpe: 'saque', direcao: 'centro', efeito: 'flat' },
  { x: 55, y: 12, side: 'server', courtScope: 'own', pointType: 'DOUBLE_FAULT', situacao: 'saque', golpe: 'saque', direcao: 'centro', efeito: 'flat' },
  { x: 60, y: 12, side: 'server', courtScope: 'own', pointType: 'DOUBLE_FAULT', situacao: 'saque', golpe: 'saque', direcao: 'centro', efeito: 'flat' },
  { x: 30, y: 70, side: 'receiver', courtScope: 'target', pointType: 'WINNER', situacao: 'fundo', golpe: 'fh', direcao: 'cruzada', efeito: 'topspin' },
  { x: 70, y: 65, side: 'receiver', courtScope: 'target', pointType: 'WINNER', situacao: 'fundo', golpe: 'bh', direcao: 'paralela', efeito: 'slice' },
];

describe('Heatmap UX & a11y fixes', () => {
  it('renderiza marcadores em overlay SVG z-20 acima da faixa da rede', () => {
    const { container } = render(<CourtHeatmap spots={sampleSpots.slice(0, 2)} courtType="GRASS" label="João" />);
    const overlay = container.querySelector('svg.z-20');
    expect(overlay).not.toBeNull();
    expect(overlay?.getAttribute('class')).toContain('overflow-visible');
    expect(overlay?.querySelector('circle')?.getAttribute('stroke')).toBe('#0f172a');
    expect(overlay?.querySelector('polygon')?.getAttribute('stroke')).toBe('#92400e');
  });

  it('ordena chips por contagem, gera ids/names únicos nos selects e atualiza legenda', () => {
    const stats = { heatmap: { visible: true, total: 6, points: sampleSpots, player1: sampleSpots, player2: sampleSpots } };
    const { container } = render(
      <HeatmapSection stats={stats as never} player1Name="João" player2Name="Matteo" report={{ courtType: 'GRASS' } as never} />,
    );
    const typeGroup = screen.getByRole('group', { name: 'Como terminou o ponto — João' });
    const labels = Array.from(typeGroup.querySelectorAll('button')).map((b) => b.textContent);
    expect(labels).toEqual(['Todos (6)', 'Dupla Falta (3)', 'Winner (2)', 'Ace (1)']);

    const selects = Array.from(container.querySelectorAll('select'));
    expect(selects).toHaveLength(8);
    expect(new Set(selects.map((s) => s.id)).size).toBe(8);
    expect(new Set(selects.map((s) => s.name)).size).toBe(8);
    expect(selects.every((s) => s.id.length > 0 && s.name.startsWith('heatmap-'))).toBe(true);
    expect(screen.getByText(/borda escura/)).toBeInTheDocument();
    expect(screen.getByText(/borda âmbar/)).toBeInTheDocument();
  });

  it('diferencia tons dos chips de quique no Fio do Jogo', () => {
    expect(resolveDetailChipClass('Quique: própria')).toContain('telemetry-alert');
    expect(resolveDetailChipClass('Quique: alvo')).toContain('telemetry-volt');
    expect(resolveDetailChipClass('Lado Ig')).not.toContain('telemetry-alert');
  });

  it('documenta OBS/Alvo/Própria na legenda da Timeline e mantém aria-label', () => {
    render(<TimelineLegend player1Name="João" player2Name="Matteo" />);
    expect(screen.getByText(/observações, nota de áudio e badge de quique/)).toBeInTheDocument();
    expect(screen.getByText(/quadra adversária/)).toBeInTheDocument();
    render(<table><TimelineTableHead /></table>);
    expect(screen.getByLabelText('Observações, áudio e quique', { selector: 'th' })).toBeInTheDocument();
  });

  it('alinha dimensões quadradas responsivas e shrink-0 no BrandLogo xl', () => {
    const { container } = render(<BrandLogo size="xl" href="/dashboard" />);
    expect(container.querySelector('a')?.className).toContain('shrink-0');
    expect(container.querySelector('img')?.className).toContain('h-16 w-16 sm:h-24 sm:w-24');
  });
});
