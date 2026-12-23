/**
 * @jest-environment jsdom
 */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import OnboardingPage from '../page';
import { onboardingSessionKey, onboardingStorageKey } from '@/lib/onboarding';
import { clearAuthMeCache } from '@/lib/auth-me-client';

const mockReplace = jest.fn();
const mockPush = jest.fn();
const mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => mockSearchParams,
}));

function mockMe(data: Record<string, unknown>) {
  (global.fetch as jest.Mock).mockResolvedValue({
    ok: true,
    json: async () => ({
      user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: null },
      activeArea: 'ATLETA',
      availableAreas: [],
      ...data,
    }),
  });
}

function advanceTimes(times: number) {
  Array.from({ length: times }).forEach(() => {
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
  });
}

describe('OnboardingPage', () => {
  beforeEach(() => {
    clearAuthMeCache();
    window.localStorage.clear();
    window.sessionStorage.clear();
    global.fetch = jest.fn() as jest.Mock;
    mockReplace.mockClear();
    mockSearchParams.delete('next');
    mockSearchParams.delete('perfil');
    mockSearchParams.delete('replay');
    mockSearchParams.delete('mode');
  });

  it('percorre 6 passos de atleta avulso e persiste no servidor ao concluir', async () => {
    mockMe({});
    render(<OnboardingPage />);

    expect(await screen.findByText('Início e menu')).toBeInTheDocument();
    advanceTimes(5);
    expect(screen.getByRole('link', { name: /Abrir guia completo na Academy/i })).toHaveAttribute('href', '/help');
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(global.fetch).toHaveBeenCalledWith('/api/auth/onboarding/complete', { method: 'POST' });
    expect(window.localStorage.getItem(onboardingStorageKey('u-1'))).toBe('1');
  });

  it('pular sem marcar o checkbox vale apenas para a sessão atual', async () => {
    mockMe({});
    render(<OnboardingPage />);

    await screen.findByText('Início e menu');
    fireEvent.click(screen.getByRole('button', { name: 'Pular Introdução' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(window.sessionStorage.getItem(onboardingSessionKey('u-1'))).toBe('1');
    expect(window.localStorage.getItem(onboardingStorageKey('u-1'))).toBeNull();
  });

  it('permite rever o tour com replay=1 mesmo após onboardedAt', async () => {
    mockSearchParams.set('replay', '1');
    mockMe({ user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: '2026-12-07T10:00:00Z' } });
    render(<OnboardingPage />);

    expect(await screen.findByText('Início e menu')).toBeInTheDocument();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('não repete a introdução quando o servidor já retorna onboardedAt', async () => {
    mockMe({ user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: '2026-12-07T10:00:00Z' } });
    render(<OnboardingPage />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
  });

  it('exibe 6 passos do responsável com ECA e autorizações', async () => {
    mockMe({ activeArea: 'RESPONSAVEL', user: { id: 'u-2', role: 'RESPONSAVEL', name: 'Pai', onboardedAt: null } });
    render(<OnboardingPage />);

    expect(await screen.findByText('Seu papel: supervisão pelo ECA')).toBeInTheDocument();
    advanceTimes(5);
    expect(screen.getByText('Modo Básico × Anotador')).toBeInTheDocument();
  });

  it('respeita o destino seguro recebido em next', async () => {
    mockSearchParams.set('next', '/escolher-area');
    mockMe({ activeArea: null });
    render(<OnboardingPage />);

    await screen.findByText('Início e menu');
    advanceTimes(5);
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/escolher-area'));
  });
});
