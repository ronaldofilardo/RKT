/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FinanceiroUserIdentityCell } from '../financeiro-user-identity-cell';
import { FinanceiroExemptionsSubtab } from '../financeiro-exemptions-subtab';
import type { FinancialUserItem } from '../financeiro-types';

const mockFetchHistory = jest.fn();
const mockFetchTarget = jest.fn();

jest.mock('../../exemptions.api', () => ({
  fetchExemptionsHistory: (...args: unknown[]) => mockFetchHistory(...args),
  fetchTargetExemptions: (...args: unknown[]) => mockFetchTarget(...args),
  grantExemptionApi: jest.fn(),
  revokeExemptionApi: jest.fn(),
}));

jest.mock('@/components/Toast', () => ({
  useToast: () => ({ toast: jest.fn() }),
}));

const EXEMPT_USER: FinancialUserItem = {
  id: 'u-1', subscriptionId: null, name: 'Jordan Air', email: 'jordan@mkt.com', cpf: null,
  role: 'GUARDIAN', profiles: ['Responsável'], createdAt: '2026-12-01T00:00:00.000Z',
  clubName: null, status: 'EXEMPT', planTier: 'FAMILY', planName: 'Família (Isento)',
  cycle: null, billingType: null, monthlyFee: 0, dueDate: null, nextAdjustmentAt: null,
  daysUntilAdjustment: null, adjustmentUrgency: 'NONE', reajusteNotifiedAt: null,
  matchesUsed: 5, matchesLimit: 30, daysRemaining: 50, canCreateMatch: true,
  message: 'Isento', isClubOnlyMember: false, exemptionTargetType: 'USER',
  exemptionTargetId: 'u-1', exemptionSummary: '60d E 30 partidas', feeDiscountSummary: null,
};

describe('Financeiro — Histórico e Inspeção de Isenções', () => {
  beforeEach(() => { jest.clearAllMocks(); });

  it('torna o nome clicável na coluna Usuário quando há isenção individual', () => {
    const onInspect = jest.fn();
    render(<FinanceiroUserIdentityCell user={EXEMPT_USER} onInspectExemption={onInspect} />);
    const btn = screen.getByRole('button', { name: 'Jordan Air' });
    fireEvent.click(btn);
    expect(onInspect).toHaveBeenCalledWith(EXEMPT_USER);
  });

  it('não torna o nome clicável para membro Via Academia', () => {
    const onInspect = jest.fn();
    render(<FinanceiroUserIdentityCell user={{ ...EXEMPT_USER, isClubOnlyMember: true }} onInspectExemption={onInspect} />);
    expect(screen.queryByRole('button', { name: 'Jordan Air' })).toBeNull();
    expect(screen.getByText('Jordan Air')).toBeInTheDocument();
  });

  it('renderiza tabela global de isenções com consumo salvo e abre drawer ao clicar no beneficiário', async () => {
    mockFetchHistory.mockResolvedValue({
      items: [{
        id: 'ex-1', targetType: 'USER', targetId: 'u-1', targetName: 'Jordan Air',
        targetSubtitle: 'jordan@mkt.com', layer: 'ACCESS_GRANT', status: 'EXHAUSTED',
        effectiveStatus: 'EXHAUSTED', summary: 'Acesso gratuito por 60 dias E 30 partidas',
        grantedPlanTier: 'FAMILY', combineMode: 'AND', matchesEnabled: true, matchLimit: 30,
        matchesUsedAtClose: 30, reasonCode: 'COURTESY', notes: 'Teste família',
        grantedByName: 'Suporte Ana', grantedAt: '2026-12-01T12:00:00.000Z',
        revokedByName: null, revokedAt: null, revokeMode: null, revokeReason: null,
      }],
      total: 1, page: 1, pageSize: 25, totalPages: 1,
    });
    mockFetchTarget.mockResolvedValue({
      accessGrant: null, accessEvaluation: null, feeDiscount: null,
      trialBlockedByExemption: true, history: [],
    });

    render(<FinanceiroExemptionsSubtab />);
    await waitFor(() => expect(screen.getByText('Jordan Air')).toBeInTheDocument());
    expect(screen.getByText('Usou 30/30 partidas')).toBeInTheDocument();
    expect(screen.getByText('Família')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Jordan Air' }));
    await waitFor(() => expect(screen.getByRole('dialog', { name: /Política de isenção de Jordan Air/i })).toBeInTheDocument());
  });
});
