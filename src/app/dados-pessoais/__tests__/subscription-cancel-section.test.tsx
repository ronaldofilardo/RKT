/** @jest-environment jsdom */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { SubscriptionCancelSection } from '../subscription-cancel-section';

describe('SubscriptionCancelSection (F3)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('não renderiza para CT, menor, clubOnly ou sem assinatura ativa', () => {
    expect(render(<SubscriptionCancelSection billingStatus="ACTIVE" billingTarget="GESTOR_CT" billingPlanId="CT_FULL" />).container.firstChild).toBeNull();
    expect(render(<SubscriptionCancelSection billingStatus="FREE_TRIAL" billingTarget="ATLETA_INDEPENDENTE" billingPlanId={null} />).container.firstChild).toBeNull();
    expect(render(<SubscriptionCancelSection billingStatus="ACTIVE" billingTarget="ATLETA_INDEPENDENTE" billingPlanId="ATLETA_PRO" minor />).container.firstChild).toBeNull();
  });

  it('abre diálogo de confirmação e chama POST /api/billing/subscription/cancel', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) }) as unknown as typeof fetch;

    render(
      <SubscriptionCancelSection
        billingStatus="ACTIVE"
        billingTarget="ATLETA_INDEPENDENTE"
        billingPlanId="ATLETA_PRO"
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar assinatura' }));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/billing/subscription/cancel', expect.objectContaining({ method: 'POST' }));
      expect(screen.getByText('Sua assinatura foi cancelada com sucesso.')).toBeInTheDocument();
    });
  });
});
