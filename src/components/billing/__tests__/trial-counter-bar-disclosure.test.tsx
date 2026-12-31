/** @jest-environment jsdom */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrialCounterBar } from '../trial-counter-bar';
import type { BillingAccountState } from '@/types/billing';

const base: BillingAccountState = {
  status: 'FREE_TRIAL', target: 'ATLETA_INDEPENDENTE', planId: null,
  matchesUsed: 1, matchesLimit: 3, daysRemaining: 18, daysLimit: 30,
  canCreateMatch: true, canAddAthletes: true, message: '1 de 3',
};

describe('TrialCounterBar disclosure', () => {
  it('inicia detalhes pós-teste recolhidos e alterna com Ler mais e Ler menos', () => {
    render(<TrialCounterBar billing={base} onOpenPlans={jest.fn()} />);
    const toggle = screen.getByRole('button', { name: 'Ler mais' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText(/60 dias no total/i)).toBeNull();
    fireEvent.click(toggle);
    expect(screen.getByText(/60 dias no total/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ler menos' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('não exibe Ler mais em mensagens curtas de INACTIVE e PAST_DUE', () => {
    const { rerender } = render(<TrialCounterBar billing={{ ...base, status: 'INACTIVE' }} onOpenPlans={jest.fn()} />);
    expect(screen.queryByRole('button', { name: 'Ler mais' })).toBeNull();
    rerender(<TrialCounterBar billing={{ ...base, status: 'PAST_DUE' }} onOpenPlans={jest.fn()} />);
    expect(screen.queryByRole('button', { name: 'Ler mais' })).toBeNull();
  });
});
