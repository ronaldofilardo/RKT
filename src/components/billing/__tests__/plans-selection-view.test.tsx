/**
 * @jest-environment jsdom
 */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BILLING_PLANS } from '@/core/billing/billing-plans';
import type { BillingAccountState, PlanDefinition } from '@/types/billing';
import { PlansSelectionView } from '../plans-selection-view';
import { PaywallModal } from '../paywall-modal';

const originalFetch = global.fetch;

function buildStaleDbPlan(planId: string): PlanDefinition {
  const base = BILLING_PLANS.find((plan) => plan.id === planId) as PlanDefinition;
  return {
    ...base,
    tooltip: '',
    features: [{ title: 'Anotação de partidas', included: true }],
  };
}

describe('PlansSelectionView e PaywallModal (paridade com /signup)', () => {
  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('mantém franquia canônica, badge Recomendado e tooltip fallback após fetch com banco antigo', async () => {
    const staleItems = [buildStaleDbPlan('RESPONSAVEL_PRO'), buildStaleDbPlan('FAMILY')];
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ items: staleItems }),
    }) as jest.Mock;

    render(
      <PlansSelectionView
        target="RESPONSAVEL"
        selectedPlanId="FAMILY"
        onSelectPlan={jest.fn()}
        cycle="MONTHLY"
        onCycleChange={jest.fn()}
      />,
    );

    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith('/api/billing/plans'));
    expect(await screen.findByText('Responsável + até 3 dependentes (Atleta Pro)')).toBeInTheDocument();
    expect(screen.getByText('Anotação ilimitada pelo responsável · Supervisão ECA')).toBeInTheDocument();
    expect(screen.getByText('Recomendado')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Detalhes do plano Família' }));
    expect(screen.getByText(/3 dependentes criando, anotando e acompanhando partidas/i)).toBeInTheDocument();
  });

  it('pré-seleciona Coach Pro e exibe copy de degustação quando billing chega assincronamente', () => {
    const onSubscribe = jest.fn();
    const coachBilling: BillingAccountState = {
      status: 'FREE_TRIAL',
      target: 'TREINADOR_PARTICULAR',
      planId: null,
      matchesUsed: 1,
      matchesLimit: 3,
      daysRemaining: 10,
      daysLimit: 14,
      canCreateMatch: true,
      canAddAthletes: true,
      message: 'Em degustação',
    };
    const { rerender } = render(
      <PaywallModal isOpen={false} billing={null} onClose={jest.fn()} onSubscribe={onSubscribe} />,
    );

    rerender(
      <PaywallModal isOpen={true} billing={coachBilling} onClose={jest.fn()} onSubscribe={onSubscribe} />,
    );

    expect(screen.getByText('Escolha o seu plano')).toBeInTheDocument();
    expect(screen.getByText('Continuar na degustação')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Coach Pro/i })).toBeChecked();
    fireEvent.click(screen.getByText('Assinar plano escolhido'));
    expect(onSubscribe).toHaveBeenCalledWith('COACH_PRO', 'MONTHLY');
  });

  it('exibe copy de modo consulta quando degustação expirou', () => {
    const expiredBilling: BillingAccountState = {
      status: 'EXPIRED',
      target: 'GESTOR_CT',
      planId: null,
      matchesUsed: 3,
      matchesLimit: 3,
      daysRemaining: 0,
      daysLimit: 14,
      canCreateMatch: false,
      canAddAthletes: false,
      message: 'Expirado',
    };

    render(
      <PaywallModal isOpen={true} billing={expiredBilling} onClose={jest.fn()} onSubscribe={jest.fn()} />,
    );

    expect(screen.getByText('Modo Consulta: Degustação Finalizada')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Academia Performance/i })).toBeChecked();
    expect(screen.getByText('Assinar e Desbloquear')).toBeInTheDocument();
  });
});
