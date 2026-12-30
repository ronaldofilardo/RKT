/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen } from '@testing-library/react';
import { FinanceiroUserRow } from '../financeiro-user-row';
import { matchesFinancialUserFilter } from '../financeiro-users-filters';
import type { FinancialUserItem } from '../financeiro-types';

function makeItem(overrides: Partial<FinancialUserItem> = {}): FinancialUserItem {
  return {
    id: 'u-1', subscriptionId: null, name: 'Pessoa Teste', email: 'p@x.com', cpf: '123',
    role: 'ANNOTATOR', profiles: ['Responsável'], createdAt: '2026-01-01', clubName: null,
    status: 'BASIC_GUARDIAN', planTier: null, planName: 'Conta Básica (ECA)', cycle: null,
    billingType: null, monthlyFee: 0, dueDate: null, nextAdjustmentAt: null, daysUntilAdjustment: null,
    adjustmentUrgency: 'NONE', reajusteNotifiedAt: null, matchesUsed: 0, matchesLimit: null,
    daysRemaining: null, canCreateMatch: false, message: 'Supervisão ECA gratuita · sem anotação.',
    exemptionTargetType: 'USER', exemptionTargetId: 'u-1',
    ...overrides,
  };
}

describe('Financeiro — Conta Básica, Via Academia e Filtros', () => {
  it('renderiza Responsável Conta Básica com badge CONTA BÁSICA e mantém botão Isenção', () => {
    render(
      <table>
        <tbody>
          <FinanceiroUserRow user={makeItem()} onManageExemption={jest.fn()} />
        </tbody>
      </table>,
    );
    expect(screen.getByText('CONTA BÁSICA')).toBeInTheDocument();
    expect(screen.getByText('Supervisão ECA · sem anotação')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Isenção' })).toBeInTheDocument();
  });

  it('oculta botão Isenção individual e exibe Via Academia para membro exclusivo de clube', () => {
    const clubAthlete = makeItem({
      id: 'u-2', profiles: ['Atleta de Clube'], status: 'ACTIVE', planName: 'Via clube',
      isClubOnlyMember: true, exemptionTargetType: null, exemptionTargetId: null,
    });
    render(
      <table>
        <tbody>
          <FinanceiroUserRow user={clubAthlete} onManageExemption={jest.fn()} />
        </tbody>
      </table>,
    );
    expect(screen.getByText('Via Academia')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Isenção' })).not.toBeInTheDocument();
  });

  it('filtra corretamente por chip Conta Básica, Isenção vencida e por perfil', () => {
    const basic = makeItem();
    const exempt = makeItem({ id: 'u-3', status: 'EXEMPT', profiles: ['Gestor'] });
    const expiredEx = makeItem({ id: 'u-4', status: 'EXEMPTION_EXPIRED', planName: 'Isenção Vencida', profiles: ['Treinador Particular'] });

    expect(matchesFinancialUserFilter(basic, '', 'BASIC_GUARDIAN', 'RESPONSAVEL')).toBe(true);
    expect(matchesFinancialUserFilter(basic, '', 'EXEMPT', 'TODOS')).toBe(false);
    expect(matchesFinancialUserFilter(exempt, '', 'EXEMPT', 'GESTOR')).toBe(true);
    expect(matchesFinancialUserFilter(exempt, '', 'EXEMPT', 'RESPONSAVEL')).toBe(false);
    expect(matchesFinancialUserFilter(expiredEx, '', 'EXEMPTION_EXPIRED', 'TREINADOR')).toBe(true);
    expect(matchesFinancialUserFilter(expiredEx, '', 'EXEMPT', 'TODOS')).toBe(false);
  });
});

