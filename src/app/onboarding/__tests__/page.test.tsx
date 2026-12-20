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
      user: { id: 'u-1', role: 'ATLETA', name: 'Ana' },
      activeArea: 'ATLETA',
      availableAreas: [],
      ...data,
    }),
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
  });

  it('checkbox "Não mostrar esta introdução novamente" inicia desmarcado e Concluir persiste no servidor', async () => {
    mockMe({ user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: null } });
    render(<OnboardingPage />);

    expect(await screen.findByText('O que é o RKT e a telemetria de tênis')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Abrir guia completo na Academy/i })).not.toBeInTheDocument();
    const checkbox = screen.getByRole('checkbox', { name: /Não mostrar esta introdução novamente/i });
    expect(checkbox).not.toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    expect(screen.getByRole('link', { name: /Abrir guia completo na Academy/i })).toHaveAttribute('href', '/help');
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(global.fetch).toHaveBeenCalledWith('/api/auth/onboarding/complete', { method: 'POST' });
    expect(window.localStorage.getItem(onboardingStorageKey('u-1'))).toBe('1');
  });

  it('pular sem marcar o checkbox vale apenas para a sessão atual', async () => {
    mockMe({ user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: null } });
    render(<OnboardingPage />);

    await screen.findByText('O que é o RKT e a telemetria de tênis');
    fireEvent.click(screen.getByRole('button', { name: 'Pular Introdução' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(window.sessionStorage.getItem(onboardingSessionKey('u-1'))).toBe('1');
    expect(window.localStorage.getItem(onboardingStorageKey('u-1'))).toBeNull();
    expect(global.fetch).not.toHaveBeenCalledWith('/api/auth/onboarding/complete', expect.anything());
  });

  it('pular com checkbox marcado persiste no servidor e no cache local', async () => {
    mockMe({ user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: null } });
    render(<OnboardingPage />);

    await screen.findByText('O que é o RKT e a telemetria de tênis');
    fireEvent.click(screen.getByRole('checkbox', { name: /Não mostrar esta introdução novamente/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Pular Introdução' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(global.fetch).toHaveBeenCalledWith('/api/auth/onboarding/complete', { method: 'POST' });
    expect(window.localStorage.getItem(onboardingStorageKey('u-1'))).toBe('1');
  });

  it('não repete a introdução quando o servidor já retorna user.onboardedAt', async () => {
    mockMe({ user: { id: 'u-1', role: 'ATLETA', name: 'Ana', onboardedAt: '2026-12-07T10:00:00Z' } });
    render(<OnboardingPage />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/atleta'));
    expect(screen.queryByText('O que é o RKT e a telemetria de tênis')).not.toBeInTheDocument();
  });

  it('respeita o destino seguro recebido em next', async () => {
    mockSearchParams.set('next', '/escolher-area');
    mockMe({ activeArea: null });
    render(<OnboardingPage />);

    await screen.findByText('O que é o RKT e a telemetria de tênis');
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Avançar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Concluir' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/escolher-area'));
  });
});
