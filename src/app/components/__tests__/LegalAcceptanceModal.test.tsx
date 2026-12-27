/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LegalAcceptanceModal } from '../LegalAcceptanceModal';
import { DashboardLegalGate } from '../../dashboard/components/DashboardLegalGate';

describe('LegalAcceptanceModal & DashboardLegalGate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exige marcação do checkbox e envia POST /api/legal/accept ao confirmar', async () => {
    const onAccepted = jest.fn();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ accepted: true, acceptedAt: '2026-12-01T10:00:00Z' }),
    }) as unknown as typeof fetch;

    render(<LegalAcceptanceModal documentKey="B3_RESPONSAVEL_v1" onAccepted={onAccepted} />);
    const btn = screen.getByRole('button', { name: 'Confirmar aceite' });
    expect(btn).toBeDisabled();

    fireEvent.click(screen.getByRole('checkbox'));
    expect(btn).toBeEnabled();
    fireEvent.click(btn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/legal/accept', expect.objectContaining({ method: 'POST' }));
      expect(onAccepted).toHaveBeenCalledTimes(1);
    });
  });

  it.each([
    ['TREINADOR_AVULSO', 'TREINADOR_PARTICULAR', /Termo de Adesão — Treinador Particular/],
    ['ATLETA', 'ATLETA_INDEPENDENTE', /Termo de Adesão — Atleta Independente/],
    ['ANOTADOR', null, /Termo de Adesão — Anotador/],
  ] as const)('DashboardLegalGate exibe modal correto para %s', async (area, target, titleRegex) => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ accepted: false }),
    }) as unknown as typeof fetch;

    render(<DashboardLegalGate activeArea={area} billingTarget={target} />);
    expect(await screen.findByRole('heading', { name: titleRegex })).toBeInTheDocument();
  });

  it('DashboardLegalGate não exibe modal B.1 para treinador vinculado a CT', () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ accepted: true }) });
    global.fetch = fetchMock as unknown as typeof fetch;
    const { container } = render(<DashboardLegalGate activeArea="TREINADOR_CLUBE" billingTarget="GESTOR_CT" />);
    expect(container.firstChild).toBeNull();
    expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining('/api/legal/accept'), expect.anything());
    expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining('/api/legal/accept'));
  });
});
