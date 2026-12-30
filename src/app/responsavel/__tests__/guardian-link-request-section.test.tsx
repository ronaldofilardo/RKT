/**
 * @jest-environment jsdom
 */
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { GuardianLinkRequestSection } from '../guardian-link-request-section';
import type { DependentSummary } from '@/app/api/guardians/me/dependents/dependents-read.logic';

const DEPENDENT: DependentSummary = {
  playerId: 'p-1',
  name: 'Ronaldo R9',
  nickname: null,
  relation: 'Pai',
  birthDate: '2012-01-01T00:00:00.000Z',
  daysUntilMajority: null,
  trainingCenterName: 'Sem Academia vinculada',
  trainingCenterId: null,
  consents: { DATA: true, BROADCAST: false, STATS: false },
};

describe('GuardianLinkRequestSection (droplist com linha de busca)', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.resetAllMocks();
  });

  it('abre o droplist, busca com debounce, seleciona entidade e envia solicitação', async () => {
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { items: [{ id: 'ct-1', kind: 'CT', name: 'Clube Alpha', detail: 'Campinas' }] } }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { status: 'PENDING', alreadyExists: false } }),
      });

    render(<GuardianLinkRequestSection dependents={[DEPENDENT]} />);
    fireEvent.click(screen.getByRole('button', { name: /Selecionar clube ou treinador/i }));

    const searchInput = screen.getByLabelText('Buscar clube ou treinador por nome');
    fireEvent.change(searchInput, { target: { value: 'Alpha' } });
    await act(async () => { jest.advanceTimersByTime(350); });

    const option = await screen.findByRole('option', { name: /Clube Alpha/i });
    fireEvent.click(option);
    fireEvent.click(screen.getByRole('button', { name: 'Solicitar vínculo' }));

    await waitFor(() => {
      expect(screen.getByText(/Solicitação enviada para Clube Alpha/i)).toBeInTheDocument();
    });
    expect(global.fetch).toHaveBeenLastCalledWith(
      '/api/guardians/me/indicate-staff',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ playerId: 'p-1', indication: { kind: 'CT', targetId: 'ct-1' } }),
      }),
    );
  });

  it('fecha o droplist ao pressionar Escape', () => {
    render(<GuardianLinkRequestSection dependents={[DEPENDENT]} />);
    const trigger = screen.getByRole('button', { name: /Selecionar clube ou treinador/i });
    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('oculta a seção quando todos os dependentes já possuem vínculo ativo', () => {
    const linked: DependentSummary = {
      ...DEPENDENT,
      trainingCenterName: 'Clube Alpha',
      trainingCenterId: 'ct-1',
      acceptedLinks: [{ id: 'l-1', kind: 'CT', name: 'Clube Alpha', since: '2026-01-01T00:00:00.000Z' }],
    };
    const { container } = render(<GuardianLinkRequestSection dependents={[linked]} />);
    expect(container.firstChild).toBeNull();
  });

  it('lista apenas dependentes sem vínculo quando há dependentes vinculados e não vinculados', () => {
    const linked: DependentSummary = {
      ...DEPENDENT,
      playerId: 'p-linked',
      name: 'Filho Vinculado',
      acceptedLinks: [{ id: 'l-2', kind: 'COACH', name: 'Coach Bob', since: '2026-01-01T00:00:00.000Z' }],
    };
    const unlinked: DependentSummary = {
      ...DEPENDENT,
      playerId: 'p-free',
      name: 'Filho Sem Vínculo',
      acceptedLinks: [],
    };
    render(<GuardianLinkRequestSection dependents={[linked, unlinked]} />);
    const highlighted = screen.getByText('Filho Sem Vínculo');
    expect(highlighted.tagName).toBe('STRONG');
    expect(highlighted).toHaveClass('uppercase', 'text-telemetry-volt');
    expect(screen.queryByText(/Filho Vinculado/i)).not.toBeInTheDocument();
  });
});
