/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ClubInfo } from '../club-info';

const CLUB_MOCK = {
  id: 'ct-1',
  name: 'Clube Alpha',
  slug: 'clube-alpha',
  legalName: 'Alpha Esportes Ltda',
  cnpj: '12345678000190',
  email: 'contato@alpha.com',
  phone: '41999999999',
  address: { rua: 'Rua A', numero: '10', cidade: 'Curitiba', estado: 'PR' },
  legalRepName: 'Carlos Silva',
};

const BILLING_MOCK = {
  billingState: { status: 'PAST_DUE', message: 'Assinatura com pagamento em atraso.' },
  subscription: { planTier: 'CT_FULL', cycle: 'MONTHLY', currentPeriodEnd: '2024-07-01T00:00:00Z', pastDueSince: '2024-06-08T00:00:00Z' },
  invoices: [{ id: 'inv-1', dueDate: '2024-06-01T00:00:00Z', value: '299.90', status: 'OVERDUE', invoiceUrl: null, bankSlipUrl: null, pixCopiaECola: null, paidAt: null }],
};

const AUTH_MOCK = {
  items: [
    { id: 'r1', playerName: 'Pedro Silva', guardianName: 'João Silva', relation: 'PAI', requestedAt: '2024-05-10T10:00:00Z', consents: { DATA: true, BROADCAST: true, STATS: false } },
    { id: 'r2', playerName: 'Ana Souza', guardianName: 'Maria Souza', relation: 'MAE', requestedAt: '2024-04-01T08:00:00Z', consents: { DATA: true, BROADCAST: true, STATS: true } },
  ],
};

describe('ClubInfo — sub-abas do Gestor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.open = jest.fn();
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/gestor/billing')) return { ok: true, json: async () => BILLING_MOCK } as Response;
      if (url.includes('/api/gestor/autorizacoes')) return { ok: true, json: async () => AUTH_MOCK } as Response;
      return { ok: true, json: async () => ({ data: CLUB_MOCK }) } as Response;
    });
  });

  it('exibe sub-aba Dados e abre contrato em nova aba ao clicar em Baixar Contrato', async () => {
    render(<ClubInfo />);
    expect(await screen.findByText('Clube Alpha')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Baixar Contrato (A.1)' }));
    expect(window.open).toHaveBeenCalledWith('/api/gestor/contract', '_blank');
  });

  it('exibe banner PAST_DUE e faturas na sub-aba Financeiro', async () => {
    render(<ClubInfo />);
    await screen.findByText('Clube Alpha');

    fireEvent.click(screen.getByRole('button', { name: 'Financeiro' }));
    await waitFor(() => {
      expect(screen.getByText(/Pagamento em atraso \(desde/i)).toBeInTheDocument();
      expect(screen.getByText('CT_FULL')).toBeInTheDocument();
      expect(screen.getByText('Vencido')).toBeInTheDocument();
    });
  });

  it('filtra autorizações parciais na sub-aba Autorizações', async () => {
    render(<ClubInfo />);
    await screen.findByText('Clube Alpha');

    fireEvent.click(screen.getByRole('button', { name: 'Autorizações' }));
    await screen.findByText('Pedro Silva');
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Parciais' }));
    expect(screen.getByText('Pedro Silva')).toBeInTheDocument();
    expect(screen.queryByText('Ana Souza')).not.toBeInTheDocument();
  });
});
