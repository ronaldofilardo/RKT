/** @jest-environment jsdom */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrialCounterBar } from '../trial-counter-bar';
import type { BillingAccountState } from '@/types/billing';

describe('TrialCounterBar', () => {
  it('não renderiza nada se o billing for null ou ACTIVE', () => {
    const { container, rerender } = render(<TrialCounterBar billing={null} onOpenPlans={jest.fn()} />);
    expect(container.firstChild).toBeNull();

    const activeBilling: BillingAccountState = {
      status: 'ACTIVE', target: null, planId: null, matchesUsed: 10,
      matchesLimit: null, daysRemaining: null, daysLimit: null,
      canCreateMatch: true, canAddAthletes: true, message: 'Ativo',
    };
    rerender(<TrialCounterBar billing={activeBilling} onOpenPlans={jest.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it('renderiza contador normal para FREE_TRIAL', () => {
    const trialBilling: BillingAccountState = {
      status: 'FREE_TRIAL', target: 'ATLETA_INDEPENDENTE', planId: null, matchesUsed: 1,
      matchesLimit: 3, daysRemaining: null, daysLimit: null,
      canCreateMatch: true, canAddAthletes: true, message: '1 de 3',
    };
    render(<TrialCounterBar billing={trialBilling} onOpenPlans={jest.fn()} />);
    expect(screen.getByText('1/3 · 30d')).toBeInTheDocument();
    expect(screen.getByText('Ver Planos')).toBeInTheDocument();
  });

  it('renderiza alerta e dispara onOpenPlans para LAST_FREE', () => {
    const onOpen = jest.fn();
    const lastFreeBilling: BillingAccountState = {
      status: 'LAST_FREE', target: 'ATLETA_INDEPENDENTE', planId: null, matchesUsed: 2,
      matchesLimit: 3, daysRemaining: null, daysLimit: null,
      canCreateMatch: true, canAddAthletes: true, message: 'Última partida',
    };
    render(<TrialCounterBar billing={lastFreeBilling} onOpenPlans={onOpen} />);
    expect(screen.getByText('Último Acesso Livre')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Ver Planos'));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('renderiza aviso de Modo Consulta quando EXPIRED', () => {
    const expiredBilling: BillingAccountState = {
      status: 'EXPIRED', target: 'ATLETA_INDEPENDENTE', planId: null, matchesUsed: 3,
      matchesLimit: 3, daysRemaining: null, daysLimit: null,
      canCreateMatch: false, canAddAthletes: false, message: 'Expirado',
    };
    render(<TrialCounterBar billing={expiredBilling} onOpenPlans={jest.fn()} />);
    expect(screen.getByText('Somente Consulta')).toBeInTheDocument();
    expect(screen.getByText('Assinar Agora')).toBeInTheDocument();
  });

  it('renderiza isenção limitada, cota do ciclo, isenção encerrada e pill de desconto FEE_DISCOUNT', () => {
    const { rerender } = render(
      <TrialCounterBar
        billing={{
          status: 'EXEMPT', exemptionKind: 'ACTIVE_LIMITED', target: 'ATLETA_INDEPENDENTE', planId: null,
          matchesUsed: 3, matchesLimit: 10, daysRemaining: 18, daysLimit: null,
          canCreateMatch: true, canAddAthletes: true,
          activeFeeDiscount: { discountPercent: 30, discountFixedCents: null, durationCycles: 3 },
          message: 'Isenção ativa: 18d restante(s) · 3/10 partidas.',
        }}
        onOpenPlans={jest.fn()}
      />,
    );
    expect(screen.getByText('Isenção · 3/10 · 18d')).toBeInTheDocument();
    expect(screen.getByText('30% OFF')).toBeInTheDocument();

    rerender(
      <TrialCounterBar
        billing={{
          status: 'EXPIRED', exemptionKind: 'CYCLE_QUOTA_REACHED', target: 'ATLETA_INDEPENDENTE', planId: null,
          matchesUsed: 10, matchesLimit: 10, daysRemaining: 12, daysLimit: null,
          canCreateMatch: false, canAddAthletes: false, message: 'Franquia do ciclo 1 atingida (10/10 partidas). Renova em 12 dia(s).',
        }}
        onOpenPlans={jest.fn()}
      />,
    );
    expect(screen.getByText('Franquia do Ciclo')).toBeInTheDocument();

    rerender(
      <TrialCounterBar
        billing={{
          status: 'EXPIRED', exemptionKind: 'EXEMPT_ENDED', target: 'ATLETA_INDEPENDENTE', planId: null,
          matchesUsed: 0, matchesLimit: 0, daysRemaining: 0, daysLimit: 0,
          canCreateMatch: false, canAddAthletes: false, message: 'Sua isenção foi encerrada.',
        }}
        onOpenPlans={jest.fn()}
      />,
    );
    expect(screen.getByText('Isenção Encerrada')).toBeInTheDocument();
  });
});
