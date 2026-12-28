/**
 * @jest-environment jsdom
 */
import '@testing-library/jest-dom';
import { render, screen, waitFor } from '@testing-library/react';
import type { BillingAccountState } from '@/types/billing';
import { BillingOverlayOrchestrator } from '../billing-overlay-orchestrator';

const billingState: BillingAccountState = {
  status: 'FREE_TRIAL',
  target: 'ATLETA_INDEPENDENTE',
  planId: null,
  matchesUsed: 0,
  matchesLimit: 3,
  daysRemaining: 30,
  daysLimit: 30,
  canCreateMatch: true,
  canAddAthletes: true,
  message: '',
};

describe('BillingOverlayOrchestrator (?abrirPlanos=1)', () => {
  it('abre PaywallModal quando billing carrega e limpa o query param da URL', async () => {
    window.history.replaceState({}, '', '/atleta?abrirPlanos=1');
    const { rerender } = render(<BillingOverlayOrchestrator billing={null} activeArea="ATLETA" />);
    expect(screen.queryByRole('dialog')).toBeNull();

    rerender(<BillingOverlayOrchestrator billing={billingState} activeArea="ATLETA" />);
    expect(await screen.findByText('Escolha o seu plano')).toBeInTheDocument();
    await waitFor(() => expect(window.location.search).toBe(''));
  });
});
