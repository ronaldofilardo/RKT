/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AthletesSection } from '../athletes-section';

jest.mock('../athletes-table', () => ({
  AthletesTable: () => <div data-testid="athletes-table">Atletas do Clube</div>,
}));

jest.mock('../affiliates-table', () => ({
  AffiliatesTable: () => <div data-testid="affiliates-table">Tabela Geral Afiliados</div>,
}));

jest.mock('../gestor-avulsos-table', () => ({
  GestorAvulsosTable: () => <div data-testid="gestor-avulsos-table">Atletas Avulsos</div>,
}));

jest.mock('@/components/Toast', () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

describe('AthletesSection - Sub-abas de Atletas', () => {
  it('exibe Meus atletas por padrão e alterna para Geral ao clicar', () => {
    render(
      <AthletesSection
        athletes={[]}
        affiliates={[]}
        selectedIds={[]}
        onSelectChange={jest.fn()}
        onSelectAll={jest.fn()}
        onCreateAthlete={jest.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Meus atletas' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Avulsos' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Geral' })).toBeInTheDocument();
    expect(screen.getByTestId('athletes-table')).toBeInTheDocument();
    expect(screen.queryByTestId('affiliates-table')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Avulsos' }));
    expect(screen.getByTestId('gestor-avulsos-table')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Geral' }));

    expect(screen.getByTestId('affiliates-table')).toBeInTheDocument();
    expect(screen.queryByTestId('athletes-table')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Solicitações' })).toBeInTheDocument();
  });

  it('exibe subaba Solicitações quando há solicitações pendentes', () => {
    render(
      <AthletesSection
        athletes={[]}
        affiliates={[]}
        requests={[{
          id: 'r-1', playerId: 'p-1', playerName: 'João', birthDate: null,
          relation: 'Pai', guardianName: 'Carlos', consents: { DATA: true, BROADCAST: false, STATS: false },
          requestedAt: '2026-12-01T10:00:00Z',
        }]}
        selectedIds={[]}
        onSelectChange={jest.fn()}
        onSelectAll={jest.fn()}
        onCreateAthlete={jest.fn()}
      />,
    );

    const reqBtn = screen.getByRole('button', { name: 'Solicitações (1)' });
    expect(reqBtn).toBeInTheDocument();
    fireEvent.click(reqBtn);
    expect(screen.getByText('João')).toBeInTheDocument();
  });
});
