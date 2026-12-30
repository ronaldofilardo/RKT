/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { AccountFinanceiroPanel } from '../account-financeiro-panel';

describe('AccountFinanceiroPanel', () => {
  beforeEach(() => { jest.restoreAllMocks(); });

  it('exibe plano atual, forma de pagamento PIX e tabela de faturas', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        billingState: { status: 'ACTIVE', canCreateMatch: true, message: 'Assinatura ativa', planId: 'ATLETA_PRO' },
        coverage: { kind: 'PERSONAL', label: 'Conta individual' },
        subscription: {
          id: 'sub-1', planTier: 'ATLETA_PRO', planLabel: 'Atleta Pro', cycle: 'MONTHLY',
          status: 'ACTIVE', effectiveValue: '19.99', paymentMethod: 'PIX',
          currentPeriodEnd: '2027-01-30T00:00:00.000Z', pastDueSince: null,
        },
        invoices: [{
          id: 'inv-1', dueDate: '2026-12-30T00:00:00.000Z', value: '19.99', status: 'PAID',
          billingType: 'PIX', invoiceUrl: null, bankSlipUrl: null, pixCopiaECola: null, paidAt: '2026-12-30T00:00:00.000Z',
        }],
      }),
    }) as any;

    render(<AccountFinanceiroPanel />);
    await waitFor(() => expect(screen.getByText('Atleta Pro')).toBeInTheDocument());
    expect(screen.getAllByText('PIX').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Histórico de Pagamentos')).toBeInTheDocument();
  });

  it('exibe banner de cobertura Via Academia sem botão Ver Planos', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        billingState: { status: 'ACTIVE', canCreateMatch: true, message: 'Via academia', isLinkedToPayingEntity: true },
        coverage: { kind: 'CLUB', label: 'Coberto pela academia CT RKT — sem cobranças individuais.' },
        subscription: null,
        invoices: [],
      }),
    }) as any;

    render(<AccountFinanceiroPanel onOpenPlans={jest.fn()} />);
    await waitFor(() => expect(screen.getByText(/Coberto pela academia CT RKT/i)).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: 'Ver Planos' })).toBeNull();
  });
});
