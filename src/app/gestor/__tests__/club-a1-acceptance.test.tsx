/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ClubA1ContractAcceptance } from '../club-a1-contract-acceptance';

describe('ClubA1ContractAcceptance (Épico 3.7)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('exige nome do clube + checkbox e envia ctId no POST /api/legal/accept', async () => {
    global.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/api/legal/accept') && init?.method === 'POST') {
        return { ok: true, json: async () => ({ accepted: true, acceptedAt: '2026-12-02T10:00:00Z' }) } as Response;
      }
      if (url.includes('/api/legal/accept')) {
        return { ok: true, json: async () => ({ accepted: false }) } as Response;
      }
      return { ok: true, json: async () => ({ data: { name: 'Clube Alpha' } }) } as Response;
    });

    render(<ClubA1ContractAcceptance ctId="ct-1" />);

    expect(await screen.findByRole('heading', { name: /Contrato de Prestação de Serviços — Clube\/Academia/i })).toBeInTheDocument();
    expect(await screen.findByText('Clube Alpha')).toBeInTheDocument();

    const btn = screen.getByRole('button', { name: 'Assinar e confirmar aceite' });
    fireEvent.click(screen.getByRole('checkbox'));
    expect(btn).toBeDisabled();

    fireEvent.change(screen.getByPlaceholderText('Nome do clube'), { target: { value: 'clube alpha' } });
    expect(btn).toBeEnabled();
    fireEvent.click(btn);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/legal/accept',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ documentKey: 'A1_CLUBE_v1', documentVersion: '1.0', ctId: 'ct-1' }),
        }),
      );
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('não renderiza modal quando ctId é null', () => {
    global.fetch = jest.fn() as unknown as typeof fetch;
    const { container } = render(<ClubA1ContractAcceptance ctId={null} />);
    expect(container.firstChild).toBeNull();
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
