/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ToastProvider } from '@/components/Toast';
import { GerenciarIsencaoModal } from '../gerenciar-isencao-modal';

describe('GerenciarIsencaoModal', () => {
  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        accessGrant: {
          id: 'ex-1', status: 'ACTIVE', timeEnabled: true, cycleDays: 30, autoRenew: true,
          maxCycles: null, matchesEnabled: false, matchLimit: null, expiresAt: null, grantedAt: '2026-01-01',
        },
        accessEvaluation: { active: true, message: 'Isenção ativa: ciclo 1 (20d).' },
        feeDiscount: null,
        trialBlockedByExemption: false,
      }),
    }) as unknown as typeof fetch;
  });

  it('exibe botões de revogação imediata e ao fim do ciclo (D1) e resumo em tempo real', async () => {
    render(
      <ToastProvider>
        <GerenciarIsencaoModal open onOpenChange={jest.fn()} targetType="CT" targetId="ct-1" targetName="CT Teste" />
      </ToastProvider>,
    );

    expect(await screen.findByRole('button', { name: 'Encerrar ao fim do ciclo atual' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Desabilitar agora (sem degustação)' })).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText(/Isenção por Número de Partidas/));
    fireEvent.change(screen.getByPlaceholderText(/Quantidade de partidas/), { target: { value: '10' } });
    expect(screen.getByText(/10 partidas por ciclo de 30 dias/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Aplicar Política' }));
    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith('/api/suporte/exemptions', expect.objectContaining({ method: 'POST' })));
  });
});
