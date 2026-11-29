/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AdminOperationalSettings } from '../admin-operational-settings';

describe('AdminOperationalSettings', () => {
  beforeEach(() => {
    (global as any).fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: async () => ({
          items: [
            {
              id: 'ATLETA_PRO',
              name: 'Atleta Pro',
              target: 'ATLETA_INDEPENDENTE',
              monthlyPrice: 19.99,
              yearlyPrice: 199.99,
              quotaAthletes: 1,
              quotaCoaches: 0,
              quotaMatches: null,
              tooltip: 'Acesso completo',
              features: [],
            },
          ],
        }),
      })
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renderiza o cabeçalho de Configurações Operacionais e o catálogo de planos', async () => {
    render(<AdminOperationalSettings />);

    expect(screen.getByText('Configurações Operacionais')).toBeInTheDocument();
    expect(screen.getByText('Planos & Precificação')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Catálogo de Planos')).toBeInTheDocument();
      expect(screen.getByText('Atleta Pro')).toBeInTheDocument();
      expect(screen.getByText('+ Novo Plano')).toBeInTheDocument();
    });
  });
});
